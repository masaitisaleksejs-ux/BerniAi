-- ============================================================
-- Bērns.AI — Supabase Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- USERS TABLE
-- ============================================================
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'teacher' check (role in ('teacher', 'admin', 'specialist')),
  institution_id uuid,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================================
-- INSTITUTIONS TABLE
-- ============================================================
create table public.institutions (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  address text,
  created_at timestamptz default now() not null
);

-- ============================================================
-- GROUPS TABLE
-- ============================================================
create table public.groups (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  age_range text,
  teacher_id uuid references public.users(id) on delete cascade not null,
  institution_id uuid references public.institutions(id) on delete set null,
  created_at timestamptz default now() not null
);

-- ============================================================
-- CHILDREN TABLE
-- ============================================================
create table public.children (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  surname text not null,
  birth_date date,
  group_id uuid references public.groups(id) on delete set null,
  profile_image_url text,
  notes text,
  teacher_id uuid references public.users(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================================
-- OBSERVATION CATEGORIES (lookup)
-- ============================================================
create table public.observation_categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  description text,
  color text,
  sort_order int default 0
);

insert into public.observation_categories (name, color, sort_order) values
  ('Sociālā un emocionālā attīstība', '#ff8fab', 1),
  ('Kognitīvā attīstība', '#7c6af7', 2),
  ('Valodas attīstība', '#74c0fc', 3),
  ('Fiziskā attīstība', '#6ecfb5', 4),
  ('Radošā darbība', '#ffb997', 5),
  ('Pašapkalpošanās prasmes', '#ffd43b', 6),
  ('Matemātiskā domāšana', '#a78bfa', 7),
  ('Dabaszinātņu izpratne', '#4ade80', 8);

-- ============================================================
-- TALENT TRAITS (lookup)
-- ============================================================
create table public.talent_traits (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  emoji text,
  description text
);

insert into public.talent_traits (name, emoji) values
  ('Mākslinieciskais talants', '🎨'),
  ('Muzikālais talants', '🎵'),
  ('Fiziski aktīvs', '⚡'),
  ('Valodas dāvana', '💬'),
  ('Matemātiskā domāšana', '🔢'),
  ('Sociālā vadība', '👑'),
  ('Radošā iztēle', '✨'),
  ('Empātija un rūpēšanās', '💖'),
  ('Zinātkāre un pētniecība', '🔍'),
  ('Tehnoloģiskā apdāvinātība', '🤖');

-- ============================================================
-- DEVELOPMENT DIRECTIONS (lookup)
-- ============================================================
create table public.development_directions (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  description text
);

insert into public.development_directions (name) values
  ('Emocionālā regulācija'),
  ('Sociālā saskarsme'),
  ('Valodas bagātināšana'),
  ('Motorikas attīstība'),
  ('Koncentrēšanās spējas'),
  ('Pašapziņas veidošana'),
  ('Radošuma veicināšana'),
  ('Loģiskā domāšana'),
  ('Patstāvība'),
  ('Sadarbības prasmes');

-- ============================================================
-- OBSERVATIONS TABLE
-- ============================================================
create table public.observations (
  id uuid default uuid_generate_v4() primary key,
  child_id uuid references public.children(id) on delete cascade not null,
  teacher_id uuid references public.users(id) on delete cascade not null,
  category text not null,
  talent_trait text,
  development_direction text,
  positive_observation text not null,
  developmental_observation text,
  teacher_note text,
  voice_transcript text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================================
-- AI REPORTS TABLE
-- ============================================================
create table public.ai_reports (
  id uuid default uuid_generate_v4() primary key,
  child_id uuid references public.children(id) on delete cascade,
  teacher_id uuid references public.users(id) on delete cascade not null,
  report_type text not null check (report_type in ('monthly_summary', 'talent_trends', 'recommendations', 'assessment', 'group_report')),
  content text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now() not null
);

-- ============================================================
-- GENERATED DOCUMENTS TABLE
-- ============================================================
create table public.generated_documents (
  id uuid default uuid_generate_v4() primary key,
  child_id uuid references public.children(id) on delete set null,
  teacher_id uuid references public.users(id) on delete cascade not null,
  document_type text not null check (document_type in ('pdf', 'word', 'csv', 'xlsx')),
  file_url text,
  file_name text not null,
  created_at timestamptz default now() not null
);

-- ============================================================
-- ACTIVITY LOGS TABLE
-- ============================================================
create table public.activity_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb default '{}',
  created_at timestamptz default now() not null
);

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_children_teacher on public.children(teacher_id);
create index idx_children_group on public.children(group_id);
create index idx_observations_child on public.observations(child_id);
create index idx_observations_teacher on public.observations(teacher_id);
create index idx_observations_created on public.observations(created_at desc);
create index idx_ai_reports_child on public.ai_reports(child_id);
create index idx_ai_reports_teacher on public.ai_reports(teacher_id);
create index idx_activity_logs_user on public.activity_logs(user_id);
create index idx_groups_teacher on public.groups(teacher_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
alter table public.institutions enable row level security;
alter table public.users enable row level security;
alter table public.groups enable row level security;
alter table public.children enable row level security;
alter table public.observations enable row level security;
alter table public.ai_reports enable row level security;
alter table public.generated_documents enable row level security;
alter table public.activity_logs enable row level security;
alter table public.observation_categories enable row level security;
alter table public.talent_traits enable row level security;
alter table public.development_directions enable row level security;

-- Institutions: readable by all authenticated users, manageable by admins
create policy "Institutions: read by authenticated" on public.institutions
  for select using (auth.role() = 'authenticated');
create policy "Institutions: insert by authenticated" on public.institutions
  for insert with check (auth.role() = 'authenticated');
create policy "Institutions: update by authenticated" on public.institutions
  for update using (auth.role() = 'authenticated');

-- Users: can read/update own profile
create policy "Users: read own" on public.users
  for select using (auth.uid() = id);
create policy "Users: update own" on public.users
  for update using (auth.uid() = id);
create policy "Users: insert own" on public.users
  for insert with check (auth.uid() = id);

-- Groups: teacher owns
create policy "Groups: teacher all" on public.groups
  for all using (auth.uid() = teacher_id);

-- Children: teacher owns
create policy "Children: teacher all" on public.children
  for all using (auth.uid() = teacher_id);

-- Observations: teacher owns
create policy "Observations: teacher all" on public.observations
  for all using (auth.uid() = teacher_id);

-- AI Reports: teacher owns
create policy "AI Reports: teacher all" on public.ai_reports
  for all using (auth.uid() = teacher_id);

-- Generated Documents: teacher owns
create policy "Documents: teacher all" on public.generated_documents
  for all using (auth.uid() = teacher_id);

-- Activity Logs: teacher owns
create policy "Activity: teacher all" on public.activity_logs
  for all using (auth.uid() = user_id);

-- Lookup tables: readable by all authenticated users
create policy "Categories: read all" on public.observation_categories
  for select using (auth.role() = 'authenticated');
create policy "Talents: read all" on public.talent_traits
  for select using (auth.role() = 'authenticated');
create policy "Directions: read all" on public.development_directions
  for select using (auth.role() = 'authenticated');

-- ============================================================
-- TRIGGERS for updated_at
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at before update on public.users
  for each row execute function update_updated_at();
create trigger children_updated_at before update on public.children
  for each row execute function update_updated_at();
create trigger observations_updated_at before update on public.observations
  for each row execute function update_updated_at();

-- ============================================================
-- HANDLE NEW USER (auto-create profile)
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    'teacher'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- SEED DATA (example data for testing)
-- ============================================================
-- Note: Replace 'YOUR_USER_ID' with actual user UUID from auth.users

-- Uncomment to seed test data:
/*
do $$
declare
  test_teacher_id uuid := 'YOUR_USER_ID';  -- Replace this!
  test_group_id uuid := uuid_generate_v4();
  child1_id uuid := uuid_generate_v4();
  child2_id uuid := uuid_generate_v4();
begin
  -- Create group
  insert into public.groups (id, name, teacher_id) values
    (test_group_id, 'Saulītes', test_teacher_id);

  -- Create children
  insert into public.children (id, name, surname, birth_date, group_id, teacher_id) values
    (child1_id, 'Anna', 'Kalniņa', '2020-03-15', test_group_id, test_teacher_id),
    (child2_id, 'Jānis', 'Bērziņš', '2020-07-22', test_group_id, test_teacher_id);

  -- Create observations
  insert into public.observations (child_id, teacher_id, category, talent_trait, positive_observation, developmental_observation) values
    (child1_id, test_teacher_id, 'Radošā darbība', 'Mākslinieciskais talants',
     'Anna šodien ar lielu aizrautību zīmēja krāsainus zirnekļus. Viņas darbs bija ļoti detalizēts un radošs.',
     'Vēl veidojas spēja sadarboties kopīgos mākslas projektos.'),
    (child1_id, test_teacher_id, 'Valodas attīstība', 'Valodas dāvana',
     'Anna pastāstīja plašu stāstu par savu nedēļas nogali, izmantojot bagātu vārdu krājumu.',
     null),
    (child2_id, test_teacher_id, 'Fiziskā attīstība', 'Fiziski aktīvs',
     'Jānis demonstrēja izcilu koordināciju rotaļu laukumā — veiksmīgi izmantoja visas sporta ierīces.',
     'Turpināt attīstīt smalkās motorikas prasmes.');
end $$;
*/
