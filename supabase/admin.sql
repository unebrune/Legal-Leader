-- =====================================================================
-- LegalLeader — Espace administrateur
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run
-- =====================================================================

-- 1. Administrateurs ---------------------------------------------------
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (public.is_admin());

-- 2. Actualités --------------------------------------------------------
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  category text not null default '',
  date date not null default current_date,
  reading_time text not null default '5 min',
  image text,
  content text not null default '',
  published boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.blog_posts enable row level security;

drop policy if exists "public read published posts" on public.blog_posts;
create policy "public read published posts" on public.blog_posts
  for select using (published = true or public.is_admin());

drop policy if exists "admin write posts" on public.blog_posts;
create policy "admin write posts" on public.blog_posts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3. Textes du site ----------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);
alter table public.site_content enable row level security;

drop policy if exists "public read content" on public.site_content;
create policy "public read content" on public.site_content
  for select using (true);

drop policy if exists "admin write content" on public.site_content;
create policy "admin write content" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Demandes de devis (formulaire de contact) ------------------------
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  full_name text not null,
  email text not null,
  phone text,
  company text,
  service_interest text,
  message text not null,
  status text default 'new'
);
alter table public.quote_requests add column if not exists notes text;
alter table public.quote_requests enable row level security;

drop policy if exists "Allow inserts from anon" on public.quote_requests;
create policy "Allow inserts from anon" on public.quote_requests
  for insert to anon, authenticated with check (true);

drop policy if exists "admin manage requests" on public.quote_requests;
create policy "admin manage requests" on public.quote_requests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Stockage des images ----------------------------------------------
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects
  for select using (bucket_id = 'images');

drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'images' and public.is_admin());

drop policy if exists "admin update images" on storage.objects;
create policy "admin update images" on storage.objects
  for update to authenticated using (bucket_id = 'images' and public.is_admin());

drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'images' and public.is_admin());

-- 6. Ajouter la cliente comme administratrice -------------------------
-- Remplacer par son adresse email, puis exécuter :
-- insert into public.admins (email) values ('contact@legal-leader.fr');
