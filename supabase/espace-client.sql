-- =====================================================================
-- LegalLeader — Espace client (clients, dossiers, documents, messages)
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run
-- (après admin.sql, qui crée la fonction is_admin)
-- Tables préfixées « ec_ » : les anciennes tables dossiers / documents / messages
-- déjà présentes dans le projet ne sont PAS modifiées.
-- =====================================================================

-- 1. Clients (un client = un compte de connexion) ----------------------
create table if not exists public.ec_clients (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  company text,
  phone text,
  notes text,
  created_at timestamptz default now()
);
alter table public.ec_clients enable row level security;

drop policy if exists "client read self" on public.ec_clients;
create policy "client read self" on public.ec_clients
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "admin manage clients" on public.ec_clients;
create policy "admin manage clients" on public.ec_clients
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 2. Dossiers -----------------------------------------------------------
create table if not exists public.ec_dossiers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.ec_clients (id) on delete cascade,
  title text not null,
  service_type text,
  description text,
  status text not null default 'nouveau',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists ec_dossiers_client_idx on public.ec_dossiers (client_id);
alter table public.ec_dossiers enable row level security;

drop policy if exists "client read own dossiers" on public.ec_dossiers;
create policy "client read own dossiers" on public.ec_dossiers
  for select to authenticated using (client_id = auth.uid() or public.is_admin());

drop policy if exists "admin manage dossiers" on public.ec_dossiers;
create policy "admin manage dossiers" on public.ec_dossiers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- petite fonction : ce dossier appartient-il à la personne connectée ?
create or replace function public.ec_owns_dossier(d uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.ec_dossiers where id = d and client_id = auth.uid());
$$;

-- 3. Documents ----------------------------------------------------------
create table if not exists public.ec_documents (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.ec_dossiers (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  file_name text not null,
  storage_path text not null,
  uploaded_by text not null default 'client', -- 'client' ou 'cabinet'
  created_at timestamptz default now()
);
create index if not exists ec_documents_dossier_idx on public.ec_documents (dossier_id);
alter table public.ec_documents enable row level security;

drop policy if exists "client read own documents" on public.ec_documents;
create policy "client read own documents" on public.ec_documents
  for select to authenticated using (public.ec_owns_dossier(dossier_id) or public.is_admin());

drop policy if exists "client add documents" on public.ec_documents;
create policy "client add documents" on public.ec_documents
  for insert to authenticated
  with check (public.ec_owns_dossier(dossier_id) and user_id = auth.uid() and uploaded_by = 'client');

drop policy if exists "admin manage documents" on public.ec_documents;
create policy "admin manage documents" on public.ec_documents
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Messages -----------------------------------------------------------
create table if not exists public.ec_messages (
  id uuid primary key default gen_random_uuid(),
  dossier_id uuid not null references public.ec_dossiers (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  sender_type text not null default 'client', -- 'client' ou 'cabinet'
  content text not null,
  read_by_admin boolean not null default false,
  read_by_client boolean not null default false,
  created_at timestamptz default now()
);
create index if not exists ec_messages_dossier_idx on public.ec_messages (dossier_id, created_at);
alter table public.ec_messages enable row level security;

drop policy if exists "client read own messages" on public.ec_messages;
create policy "client read own messages" on public.ec_messages
  for select to authenticated using (public.ec_owns_dossier(dossier_id) or public.is_admin());

drop policy if exists "client send messages" on public.ec_messages;
create policy "client send messages" on public.ec_messages
  for insert to authenticated
  with check (public.ec_owns_dossier(dossier_id) and user_id = auth.uid() and sender_type = 'client');

drop policy if exists "client mark read" on public.ec_messages;
create policy "client mark read" on public.ec_messages
  for update to authenticated
  using (public.ec_owns_dossier(dossier_id) and sender_type = 'cabinet')
  with check (public.ec_owns_dossier(dossier_id) and sender_type = 'cabinet');

drop policy if exists "admin manage messages" on public.ec_messages;
create policy "admin manage messages" on public.ec_messages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- messages et documents en temps réel
do $$
begin
  alter publication supabase_realtime add table public.ec_messages;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.ec_documents;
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
