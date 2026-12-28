-- Blocksy Phase 1 — Initial PostgreSQL Schema for Supabase
-- Run via Supabase CLI or SQL Editor when connecting your project in Phase 2/3.
-- Enforces strict Row Level Security (RLS) so users can only access their own records.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  thumbnail_url text,
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_projects_updated_at on public.projects(updated_at desc);

-- ---------------------------------------------------------------------------
-- 3. Website Versions (immutable snapshots of validated WebsiteSchema JSON)
-- ---------------------------------------------------------------------------
create table if not exists public.website_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  website_schema jsonb not null,
  created_at timestamptz not null default now(),
  unique (project_id, version_number)
);

create index if not exists idx_website_versions_project_id on public.website_versions(project_id);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'fk_projects_current_version'
      and conrelid = 'public.projects'::regclass
  ) then
    alter table public.projects
      add constraint fk_projects_current_version
      foreign key (current_version_id)
      references public.website_versions(id)
      on delete set null;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 4. AI Generations Audit Log
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  response jsonb,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_generations_project_id on public.generations(project_id);
create index if not exists idx_generations_user_id on public.generations(user_id);

-- ---------------------------------------------------------------------------
-- 5. Updated-at Triggers & Auto-profile Creation
-- ---------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 6. Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.website_versions enable row level security;
alter table public.generations enable row level security;

-- Profiles
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Projects
drop policy if exists "Users can view their own projects" on public.projects;
create policy "Users can view their own projects"
  on public.projects for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own projects" on public.projects;
create policy "Users can create their own projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own projects" on public.projects;
create policy "Users can update their own projects"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own projects" on public.projects;
create policy "Users can delete their own projects"
  on public.projects for delete
  using (auth.uid() = user_id);

-- Website Versions (scoped through owning project)
drop policy if exists "Users can view versions of their own projects" on public.website_versions;
create policy "Users can view versions of their own projects"
  on public.website_versions for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = website_versions.project_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert versions for their own projects" on public.website_versions;
create policy "Users can insert versions for their own projects"
  on public.website_versions for insert
  with check (
    exists (
      select 1 from public.projects p
      where p.id = website_versions.project_id
        and p.user_id = auth.uid()
    )
  );

-- Generations
drop policy if exists "Users can view their own generations" on public.generations;
create policy "Users can view their own generations"
  on public.generations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert generations for their own projects" on public.generations;
create policy "Users can insert generations for their own projects"
  on public.generations for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.projects p
      where p.id = generations.project_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own generations" on public.generations;
create policy "Users can update their own generations"
  on public.generations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Ask PostgREST to reload its schema cache immediately after migration
notify pgrst, 'reload schema';
