-- =====================================================================
-- LegalLeader — Portail client v2
-- (références de dossier, progression, demandes au client, rendez-vous et
--  échéances, statuts et versions des documents, historique d'activité,
--  notifications, limites de fichiers)
--
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run
-- APRÈS admin.sql et espace-client.sql. Ne supprime aucune donnée.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Notes internes : déplacées dans une table réservée au cabinet
--    (avant, un client pouvait techniquement lire la colonne « notes »
--     de sa propre fiche).
-- ---------------------------------------------------------------------
create table if not exists public.ec_client_notes (
  client_id uuid primary key references public.ec_clients (id) on delete cascade,
  notes text,
  updated_at timestamptz default now()
);
alter table public.ec_client_notes enable row level security;
drop policy if exists "admin manage client notes" on public.ec_client_notes;
create policy "admin manage client notes" on public.ec_client_notes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'ec_clients' and column_name = 'notes') then
    insert into public.ec_client_notes (client_id, notes)
      select id, notes from public.ec_clients where notes is not null and notes <> ''
      on conflict (client_id) do update set notes = excluded.notes;
    alter table public.ec_clients drop column notes;
  end if;
end $$;

alter table public.ec_clients add column if not exists notifications_seen_at timestamptz default now();

-- ---------------------------------------------------------------------
-- 1. Dossiers : référence, progression
-- ---------------------------------------------------------------------
create sequence if not exists public.ec_dossier_ref_seq;
alter table public.ec_dossiers add column if not exists reference text;
alter table public.ec_dossiers add column if not exists progress int check (progress between 0 and 100);

create or replace function public.ec_set_reference()
returns trigger language plpgsql as $$
begin
  if new.reference is null or new.reference = '' then
    new.reference := 'LL-' || to_char(coalesce(new.created_at, now()), 'YYYY') || '-' ||
                     lpad(nextval('public.ec_dossier_ref_seq')::text, 4, '0');
  end if;
  return new;
end $$;

drop trigger if exists ec_dossiers_reference on public.ec_dossiers;
create trigger ec_dossiers_reference before insert on public.ec_dossiers
  for each row execute function public.ec_set_reference();

-- références pour les dossiers déjà créés
update public.ec_dossiers d set reference = 'LL-' || to_char(d.created_at, 'YYYY') || '-' ||
  lpad(nextval('public.ec_dossier_ref_seq')::text, 4, '0')
where d.reference is null;

create unique index if not exists ec_dossiers_reference_idx on public.ec_dossiers (reference);

-- ---------------------------------------------------------------------
-- 2. Documents : catégorie, statut, motif, versions, type et taille
-- ---------------------------------------------------------------------
alter table public.ec_documents add column if not exists category text not null default 'autre';
alter table public.ec_documents add column if not exists status text not null default 'recu';
alter table public.ec_documents add column if not exists review_comment text;
alter table public.ec_documents add column if not exists reviewed_at timestamptz;
alter table public.ec_documents add column if not exists version int not null default 1;
alter table public.ec_documents add column if not exists version_of uuid references public.ec_documents (id) on delete cascade;
alter table public.ec_documents add column if not exists mime_type text;
alter table public.ec_documents add column if not exists size_bytes bigint;
alter table public.ec_documents add column if not exists request_id uuid;

do $$ begin
  alter table public.ec_documents add constraint ec_documents_status_chk
    check (status in ('recu', 'verification', 'valide', 'refuse'));
exception when duplicate_object then null; end $$;

-- les documents envoyés par le cabinet sont considérés comme validés
update public.ec_documents set status = 'valide' where uploaded_by = 'cabinet' and status = 'recu';

-- un document « racine » + ses nouvelles versions appartiennent au même dossier
create or replace function public.ec_doc_in_dossier(doc uuid, d uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ec_documents where id = doc and dossier_id = d and version_of is null);
$$;

-- Règle d'envoi côté client (remplace l'ancienne) :
--  - dossier qui lui appartient, fichier rangé dans SON dossier de stockage,
--  - statut forcément « reçu », sans motif, type et taille autorisés.
drop policy if exists "client add documents" on public.ec_documents;
create policy "client add documents" on public.ec_documents
  for insert to authenticated
  with check (
    public.ec_owns_dossier(dossier_id)
    and user_id = auth.uid()
    and uploaded_by = 'client'
    and status = 'recu'
    and review_comment is null
    and reviewed_at is null
    and storage_path like (auth.uid()::text || '/' || dossier_id::text || '/%')
    and (size_bytes is null or size_bytes <= 20971520)
    and (mime_type is null or mime_type in (
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'))
    and (version_of is null or public.ec_doc_in_dossier(version_of, dossier_id))
  );

-- ---------------------------------------------------------------------
-- 3. Demandes du cabinet au client (pièce à fournir, information à
--    compléter, validation) = « Mes actions à effectuer »
-- ---------------------------------------------------------------------
create table if not exists public.ec_requests (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.ec_dossiers (id) on delete cascade,
  kind text not null check (kind in ('document', 'information', 'validation')),
  title text not null,
  description text,
  urgent boolean not null default false,
  due_date date,
  status text not null default 'a_faire' check (status in ('a_faire', 'repondu', 'valide', 'refuse', 'cloture')),
  response text,
  responded_at timestamptz,
  document_id uuid references public.ec_documents (id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists ec_requests_dossier_idx on public.ec_requests (dossier_id, status);
alter table public.ec_requests enable row level security;

drop policy if exists "client read own requests" on public.ec_requests;
create policy "client read own requests" on public.ec_requests
  for select to authenticated using (public.ec_owns_dossier(dossier_id) or public.is_admin());
drop policy if exists "admin manage requests" on public.ec_requests;
create policy "admin manage requests" on public.ec_requests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

do $$ begin
  alter table public.ec_documents add constraint ec_documents_request_fk
    foreign key (request_id) references public.ec_requests (id) on delete set null;
exception when duplicate_object then null; end $$;

-- Le client répond (information) ou valide / refuse (validation) uniquement via
-- ces fonctions : il ne peut modifier aucune autre colonne.
create or replace function public.ec_answer_request(req uuid, answer text)
returns void language plpgsql security definer set search_path = public as $$
declare r public.ec_requests;
begin
  select * into r from public.ec_requests where id = req;
  if r.id is null or not public.ec_owns_dossier(r.dossier_id) then raise exception 'Accès refusé'; end if;
  if r.kind <> 'information' or r.status <> 'a_faire' then raise exception 'Demande non modifiable'; end if;
  if coalesce(trim(answer), '') = '' then raise exception 'Réponse vide'; end if;
  update public.ec_requests set response = left(trim(answer), 5000), status = 'repondu', responded_at = now() where id = req;
end $$;

create or replace function public.ec_decide_request(req uuid, approve boolean, comment text)
returns void language plpgsql security definer set search_path = public as $$
declare r public.ec_requests;
begin
  select * into r from public.ec_requests where id = req;
  if r.id is null or not public.ec_owns_dossier(r.dossier_id) then raise exception 'Accès refusé'; end if;
  if r.kind <> 'validation' or r.status <> 'a_faire' then raise exception 'Demande non modifiable'; end if;
  update public.ec_requests
    set status = case when approve then 'valide' else 'refuse' end,
        response = nullif(left(trim(coalesce(comment, '')), 5000), ''),
        responded_at = now()
    where id = req;
end $$;

-- Un document déposé en réponse à une demande de pièce la marque « répondue »
create or replace function public.ec_doc_answers_request()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.request_id is not null then
    update public.ec_requests set status = 'repondu', responded_at = now(), document_id = new.id
      where id = new.request_id and dossier_id = new.dossier_id and kind = 'document' and status = 'a_faire';
  end if;
  return new;
end $$;
drop trigger if exists ec_documents_answer_request on public.ec_documents;
create trigger ec_documents_answer_request after insert on public.ec_documents
  for each row execute function public.ec_doc_answers_request();

-- ---------------------------------------------------------------------
-- 4. Rendez-vous et échéances
-- ---------------------------------------------------------------------
create table if not exists public.ec_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ec_clients (id) on delete cascade,
  dossier_id uuid references public.ec_dossiers (id) on delete cascade,
  kind text not null check (kind in ('rdv', 'echeance')),
  title text not null,
  starts_at timestamptz not null,
  location text,
  notes text,
  created_at timestamptz default now()
);
create index if not exists ec_events_client_idx on public.ec_events (client_id, starts_at);
alter table public.ec_events enable row level security;

drop policy if exists "client read own events" on public.ec_events;
create policy "client read own events" on public.ec_events
  for select to authenticated using (client_id = auth.uid() or public.is_admin());
drop policy if exists "admin manage events" on public.ec_events;
create policy "admin manage events" on public.ec_events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 5. Historique d'activité (rempli automatiquement, jamais par le client)
-- ---------------------------------------------------------------------
create table if not exists public.ec_activity (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ec_clients (id) on delete cascade,
  dossier_id uuid references public.ec_dossiers (id) on delete cascade,
  document_id uuid references public.ec_documents (id) on delete set null,
  kind text not null,
  actor text not null check (actor in ('client', 'cabinet')),
  title text not null,
  detail text,
  created_at timestamptz default now()
);
create index if not exists ec_activity_client_idx on public.ec_activity (client_id, created_at desc);
create index if not exists ec_activity_dossier_idx on public.ec_activity (dossier_id, created_at desc);
alter table public.ec_activity enable row level security;

drop policy if exists "client read own activity" on public.ec_activity;
create policy "client read own activity" on public.ec_activity
  for select to authenticated using (client_id = auth.uid() or public.is_admin());
drop policy if exists "admin manage activity" on public.ec_activity;
create policy "admin manage activity" on public.ec_activity
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.ec_log(p_dossier uuid, p_document uuid, p_kind text, p_actor text, p_title text, p_detail text)
returns void language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select client_id into cid from public.ec_dossiers where id = p_dossier;
  if cid is not null then
    insert into public.ec_activity (client_id, dossier_id, document_id, kind, actor, title, detail)
    values (cid, p_dossier, p_document, p_kind, p_actor, p_title, p_detail);
  end if;
end $$;

-- ec_log ne doit jamais être appelée directement (seulement par les déclencheurs)
revoke execute on function public.ec_log(uuid, uuid, text, text, text, text) from public, anon, authenticated;

create or replace function public.ec_status_label(s text)
returns text language sql immutable as $$
  select case s
    when 'nouveau' then 'Nouveau' when 'en_cours' then 'En cours'
    when 'en_attente' then 'En attente de vos pièces' when 'termine' then 'Terminé'
    when 'recu' then 'Reçu' when 'verification' then 'En cours de vérification'
    when 'valide' then 'Validé' when 'refuse' then 'Refusé' else s end;
$$;

-- documents
create or replace function public.ec_trg_documents()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform public.ec_log(new.dossier_id, new.id, 'document', new.uploaded_by,
      case when new.version > 1 then 'Nouvelle version déposée : ' else 'Document ajouté : ' end || new.file_name, null);
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    perform public.ec_log(new.dossier_id, new.id, 'document_statut', 'cabinet',
      new.file_name || ' : ' || lower(public.ec_status_label(new.status)), new.review_comment);
  end if;
  return new;
end $$;
drop trigger if exists ec_documents_activity on public.ec_documents;
create trigger ec_documents_activity after insert or update of status on public.ec_documents
  for each row execute function public.ec_trg_documents();

-- messages
create or replace function public.ec_trg_messages()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.ec_log(new.dossier_id, null, 'message', new.sender_type,
    case when new.sender_type = 'cabinet' then 'Nouveau message de votre juriste' else 'Message envoyé au cabinet' end,
    left(new.content, 140));
  return new;
end $$;
drop trigger if exists ec_messages_activity on public.ec_messages;
create trigger ec_messages_activity after insert on public.ec_messages
  for each row execute function public.ec_trg_messages();

-- dossiers
create or replace function public.ec_trg_dossiers()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform public.ec_log(new.id, null, 'dossier', 'cabinet', 'Dossier ouvert : ' || new.title, null);
  elsif new.status is distinct from old.status then
    perform public.ec_log(new.id, null, 'statut', 'cabinet',
      'Statut du dossier : ' || lower(public.ec_status_label(new.status)), new.title);
  end if;
  return new;
end $$;
drop trigger if exists ec_dossiers_activity on public.ec_dossiers;
create trigger ec_dossiers_activity after insert or update of status on public.ec_dossiers
  for each row execute function public.ec_trg_dossiers();

-- demandes
create or replace function public.ec_trg_requests()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform public.ec_log(new.dossier_id, null, 'demande', 'cabinet',
      case new.kind when 'document' then 'Pièce demandée : ' when 'information' then 'Information demandée : '
                    else 'Validation demandée : ' end || new.title, new.description);
  elsif new.status is distinct from old.status and new.status in ('repondu', 'valide', 'refuse') then
    perform public.ec_log(new.dossier_id, new.document_id, 'demande_reponse', 'client',
      case new.status when 'valide' then 'Vous avez validé : ' when 'refuse' then 'Vous avez refusé : '
                      else 'Réponse apportée : ' end || new.title, new.response);
  end if;
  return new;
end $$;
drop trigger if exists ec_requests_activity on public.ec_requests;
create trigger ec_requests_activity after insert or update of status on public.ec_requests
  for each row execute function public.ec_trg_requests();

-- rendez-vous / échéances
create or replace function public.ec_trg_events()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.ec_activity (client_id, dossier_id, kind, actor, title, detail)
  values (new.client_id, new.dossier_id, 'agenda', 'cabinet',
    case new.kind when 'rdv' then 'Rendez-vous planifié : ' else 'Échéance ajoutée : ' end || new.title,
    to_char(new.starts_at at time zone 'Europe/Paris', 'DD/MM/YYYY HH24:MI'));
  return new;
end $$;
drop trigger if exists ec_events_activity on public.ec_events;
create trigger ec_events_activity after insert on public.ec_events
  for each row execute function public.ec_trg_events();

-- notifications lues (le client ne peut modifier que cette date, via cette fonction)
create or replace function public.ec_mark_notifications_seen()
returns void language sql security definer set search_path = public as $$
  update public.ec_clients set notifications_seen_at = now() where id = auth.uid();
$$;

-- Messages : le client peut seulement marquer comme « lus » les messages du
-- cabinet ; toute autre modification est bloquée.
create or replace function public.ec_guard_message_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if new.content is distinct from old.content
       or new.sender_type is distinct from old.sender_type
       or new.dossier_id is distinct from old.dossier_id
       or new.user_id is distinct from old.user_id
       or new.read_by_admin is distinct from old.read_by_admin
       or new.created_at is distinct from old.created_at then
      raise exception 'Modification non autorisée';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists ec_messages_guard on public.ec_messages;
create trigger ec_messages_guard before update on public.ec_messages
  for each row execute function public.ec_guard_message_update();

-- temps réel
do $$ begin alter publication supabase_realtime add table public.ec_requests; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.ec_activity; exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- 6. Stockage : privé, 20 Mo max, PDF / Word / images uniquement,
--    et un client ne peut déposer QUE dans un de ses propres dossiers.
-- ---------------------------------------------------------------------
update storage.buckets
  set public = false,
      file_size_limit = 20971520,
      allowed_mime_types = array[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
  where id = 'client-documents';

create or replace function public.ec_owns_dossier_text(d text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ec_dossiers where id::text = d and client_id = auth.uid());
$$;

drop policy if exists "client upload own files" on storage.objects;
create policy "client upload own files" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'client-documents' and (
      public.is_admin()
      or ((storage.foldername(name))[1] = auth.uid()::text
          and public.ec_owns_dossier_text((storage.foldername(name))[2]))
    )
  );
