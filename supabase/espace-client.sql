-- =====================================================================
-- LegalLeader — Espace client (clients, dossiers, documents, messages)
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run
-- (après admin.sql, qui crée la fonction is_admin)
-- =====================================================================

-- 0. Anciennes tables de test (ancienne version de l'espace client) ----
-- Si des tables « dossiers / documents / messages » existent déjà avec l'ancien
-- format, on les supprime SI ELLES SONT VIDES. Si elles contiennent des données,
-- le script s'arrête avec un message (rien n'est effacé).
do $$
declare
  old_format boolean := false;
  n bigint := 0;
begin
  if to_regclass('public.dossiers') is not null and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'dossiers' and column_name = 'client_id'
  ) then
    old_format := true;
  end if;
  if to_regclass('public.messages') is not null and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'messages' and column_name = 'read_by_admin'
  ) then
    old_format := true;
  end if;
  if to_regclass('public.documents') is not null and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'documents' and column_name = 'uploaded_by'
  ) then
    old_format := true;
  end if;

  if old_format then
    if to_regclass('public.dossiers') is not null then execute 'select count(*) from public.dossiers' into n; end if;
    if n = 0 and to_regclass('public.documents') is not null then execute 'select count(*) from public.documents' into n; end if;
    if n = 0 and to_regclass('public.messages') is not null then execute 'select count(*) from public.messages' into n; end if;
    if n > 0 then
      raise exception 'Les anciennes tables dossiers/documents/messages contiennent des données : envoyez une capture à TechByWe avant de continuer.';
    end if;
    drop table if exists public.messages cascade;
    drop table if exists public.documents cascade;
    drop table if exists public.dossiers cascade;
  end if;
end $$;

-- 1. Clients (un client = un compte de connexion) ----------------------
create table if not exists public.clients (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  company text,
  phone text,
  notes text,
  created_at timestamptz default now()
);
alter table public.clients enable row level security;

drop policy if exists "client read self" on public.clients;
create policy "client read self" on public.clients
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "admin manage clients" on public.clients;
create policy "admin manage clients" on public.clients
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 2. Dossiers -----------------------------------------------------------
create table if not exists public.dossiers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null,
  service_type text,
  description text,
  status text not null default 'nouveau',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists dossiers_client_idx on public.dossiers (client_id);
alter table public.dossiers enable row level security;

drop policy if exists "client read own dossiers" on public.dossiers;
create policy "client read own dossiers" on public.dossiers
  for select to authenticated using (client_id = auth.uid() or public.is_admin());

drop policy if exists "admin manage dossiers" on public.dossiers;
create policy "admin manage dossiers" on public.dossiers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- petite fonction : ce dossier appartient-il à la personne connectée ?
create or replace function public.owns_dossier(d uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.dossiers where id = d and client_id = auth.uid());
$$;

-- 3. Documents ----------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  file_name text not null,
  storage_path text not null,
  uploaded_by text not null default 'client', -- 'client' ou 'cabinet'
  created_at timestamptz default now()
);
create index if not exists documents_dossier_idx on public.documents (dossier_id);
alter table public.documents enable row level security;

drop policy if exists "client read own documents" on public.documents;
create policy "client read own documents" on public.documents
  for select to authenticated using (public.owns_dossier(dossier_id) or public.is_admin());

drop policy if exists "client add documents" on public.documents;
create policy "client add documents" on public.documents
  for insert to authenticated
  with check (public.owns_dossier(dossier_id) and user_id = auth.uid() and uploaded_by = 'client');

drop policy if exists "admin manage documents" on public.documents;
create policy "admin manage documents" on public.documents
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Messages -----------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.dossiers (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  sender_type text not null default 'client', -- 'client' ou 'cabinet'
  content text not null,
  read_by_admin boolean not null default false,
  read_by_client boolean not null default false,
  created_at timestamptz default now()
);
create index if not exists messages_dossier_idx on public.messages (dossier_id, created_at);
alter table public.messages enable row level security;

drop policy if exists "client read own messages" on public.messages;
create policy "client read own messages" on public.messages
  for select to authenticated using (public.owns_dossier(dossier_id) or public.is_admin());

drop policy if exists "client send messages" on public.messages;
create policy "client send messages" on public.messages
  for insert to authenticated
  with check (public.owns_dossier(dossier_id) and user_id = auth.uid() and sender_type = 'client');

drop policy if exists "client mark read" on public.messages;
create policy "client mark read" on public.messages
  for update to authenticated
  using (public.owns_dossier(dossier_id) and sender_type = 'cabinet')
  with check (public.owns_dossier(dossier_id) and sender_type = 'cabinet');

drop policy if exists "admin manage messages" on public.messages;
create policy "admin manage messages" on public.messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- messages et documents en temps réel
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.documents;
exception when duplicate_object then null;
end $$;

-- 5. Stockage des documents (privé) ------------------------------------
insert into storage.buckets (id, name, public)
values ('client-documents', 'client-documents', false)
on conflict (id) do update set public = false;

-- chemin des fichiers : <id du client>/<id du dossier>/<fichier>
drop policy if exists "client read own files" on storage.objects;
create policy "client read own files" on storage.objects
  for select to authenticated
  using (bucket_id = 'client-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "client upload own files" on storage.objects;
create policy "client upload own files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'client-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "admin delete client files" on storage.objects;
create policy "admin delete client files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'client-documents' and public.is_admin());
