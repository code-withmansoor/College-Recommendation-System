-- =====================================================================
-- College Recommendation & Admission Guidance System
-- PostgreSQL schema for Supabase
-- Run this in the Supabase SQL Editor (or via `supabase db push`)
-- =====================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- =====================================================================
-- PROFILES  (extends Supabase auth.users)
-- =====================================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on profiles(role);

-- =====================================================================
-- BRANCHES
-- =====================================================================
create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text,
  created_at timestamptz not null default now()
);

create index if not exists idx_branches_name on branches(name);

-- =====================================================================
-- STUDENT PROFILES
-- =====================================================================
create table if not exists student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  exam text not null check (exam in ('KCET', 'COMEDK', 'JEE Main', 'Other')),
  exam_year int not null check (exam_year between 2000 and 2100),
  rank int check (rank > 0),
  score numeric check (score >= 0),
  category text not null check (category in ('General','OBC','SC','ST','EWS','Other')),
  budget numeric check (budget >= 0),
  preferred_state text,
  preferred_city text,
  hostel_required boolean default false,
  placement_importance smallint default 2 check (placement_importance between 1 and 3),
  fees_importance smallint default 2 check (fees_importance between 1 and 3),
  ranking_importance smallint default 2 check (ranking_importance between 1 and 3),
  infrastructure_importance smallint default 2 check (infrastructure_importance between 1 and 3),
  location_importance smallint default 2 check (location_importance between 1 and 3),
  research_importance smallint default 2 check (research_importance between 1 and 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

create index if not exists idx_student_profiles_user on student_profiles(user_id);
create index if not exists idx_student_profiles_exam on student_profiles(exam);

-- =====================================================================
-- STUDENT BRANCHES (many-to-many: student preferred branches, ordered)
-- =====================================================================
create table if not exists student_branches (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references student_profiles(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  priority smallint default 1,
  unique(student_id, branch_id)
);

create index if not exists idx_student_branches_student on student_branches(student_id);

-- =====================================================================
-- COLLEGES
-- =====================================================================
create table if not exists colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  state text not null,
  city text not null,
  type text check (type in ('Government','Private','Deemed','Autonomous')),
  established_year int,
  website text,
  logo_url text,
  description text,
  hostel_available boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_colleges_name on colleges(name);
create index if not exists idx_colleges_city on colleges(city);
create index if not exists idx_colleges_state on colleges(state);

-- =====================================================================
-- COLLEGE_BRANCHES
-- =====================================================================
create table if not exists college_branches (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  seats int,
  unique(college_id, branch_id)
);

create index if not exists idx_college_branches_college on college_branches(college_id);
create index if not exists idx_college_branches_branch on college_branches(branch_id);

-- =====================================================================
-- CUTOFFS (historical only — never predictive)
-- =====================================================================
create table if not exists cutoffs (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  exam text not null check (exam in ('KCET','COMEDK','JEE Main','Other')),
  year int not null,
  category text not null check (category in ('General','OBC','SC','ST','EWS','Other')),
  cutoff_rank int not null check (cutoff_rank > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_cutoffs_college on cutoffs(college_id);
create index if not exists idx_cutoffs_branch on cutoffs(branch_id);
create index if not exists idx_cutoffs_exam on cutoffs(exam);
create index if not exists idx_cutoffs_rank on cutoffs(cutoff_rank);

-- =====================================================================
-- RANKINGS
-- =====================================================================
create table if not exists rankings (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  ranking_body text not null,
  rank int not null check (rank > 0),
  year int not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rankings_college on rankings(college_id);
create index if not exists idx_rankings_rank on rankings(rank);

-- =====================================================================
-- PLACEMENTS
-- =====================================================================
create table if not exists placements (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  year int not null,
  placement_percentage numeric check (placement_percentage between 0 and 100),
  average_salary numeric,
  median_salary numeric,
  highest_salary numeric,
  created_at timestamptz not null default now()
);

create index if not exists idx_placements_college on placements(college_id);

-- =====================================================================
-- FEES
-- =====================================================================
create table if not exists fees (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  tuition_fee numeric not null default 0,
  hostel_fee numeric default 0,
  other_fee numeric default 0,
  year int not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_fees_college on fees(college_id);
create index if not exists idx_fees_tuition on fees(tuition_fee);

-- =====================================================================
-- INFRASTRUCTURE
-- =====================================================================
create table if not exists infrastructure (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references colleges(id) on delete cascade,
  laboratories text,
  library text,
  sports text,
  computer_facilities text,
  campus_facilities text,
  infrastructure_score numeric check (infrastructure_score between 0 and 100),
  created_at timestamptz not null default now()
);

create index if not exists idx_infrastructure_college on infrastructure(college_id);

-- =====================================================================
-- FAVORITES
-- =====================================================================
create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  college_id uuid not null references colleges(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, college_id)
);

create index if not exists idx_favorites_user on favorites(user_id);
create index if not exists idx_favorites_college on favorites(college_id);

-- =====================================================================
-- SEARCHES
-- =====================================================================
create table if not exists searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  search_parameters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_searches_user on searches(user_id);

-- =====================================================================
-- RECOMMENDATIONS
-- =====================================================================
create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  college_id uuid not null references colleges(id) on delete cascade,
  match_score numeric not null check (match_score between 0 and 100),
  category text not null check (category in ('Strong Match','Possible Match','Explore')),
  score_breakdown jsonb not null default '{}'::jsonb,
  reasons jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_recommendations_user on recommendations(user_id);
create index if not exists idx_recommendations_college on recommendations(college_id);

-- =====================================================================
-- updated_at trigger helper
-- =====================================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated on profiles;
create trigger trg_profiles_updated before update on profiles
  for each row execute function set_updated_at();

drop trigger if exists trg_student_profiles_updated on student_profiles;
create trigger trg_student_profiles_updated before update on student_profiles
  for each row execute function set_updated_at();

drop trigger if exists trg_colleges_updated on colleges;
create trigger trg_colleges_updated before update on colleges
  for each row execute function set_updated_at();

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table profiles enable row level security;
alter table student_profiles enable row level security;
alter table student_branches enable row level security;
alter table favorites enable row level security;
alter table searches enable row level security;
alter table recommendations enable row level security;

-- Public reference/catalog tables: readable by everyone (incl. anon),
-- writable only by admins (enforced in Express, using service role there).
alter table colleges enable row level security;
alter table branches enable row level security;
alter table college_branches enable row level security;
alter table cutoffs enable row level security;
alter table rankings enable row level security;
alter table placements enable row level security;
alter table fees enable row level security;
alter table infrastructure enable row level security;

-- profiles: user can read/update own row
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);
create policy "profiles_insert_own" on profiles
  for insert with check (auth.uid() = id);

-- student_profiles: owner only
create policy "student_profiles_owner" on student_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- student_branches: owner only (via student_profiles)
create policy "student_branches_owner" on student_branches
  for all using (
    exists (select 1 from student_profiles sp where sp.id = student_id and sp.user_id = auth.uid())
  ) with check (
    exists (select 1 from student_profiles sp where sp.id = student_id and sp.user_id = auth.uid())
  );

-- favorites: owner only
create policy "favorites_owner" on favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- searches: owner only
create policy "searches_owner" on searches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- recommendations: owner only
create policy "recommendations_owner" on recommendations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Catalog tables: readable by anyone (including anonymous visitors browsing colleges)
create policy "colleges_public_read" on colleges for select using (true);
create policy "branches_public_read" on branches for select using (true);
create policy "college_branches_public_read" on college_branches for select using (true);
create policy "cutoffs_public_read" on cutoffs for select using (true);
create policy "rankings_public_read" on rankings for select using (true);
create policy "placements_public_read" on placements for select using (true);
create policy "fees_public_read" on fees for select using (true);
create policy "infrastructure_public_read" on infrastructure for select using (true);

-- Note: All writes to catalog tables happen through the Express backend
-- using the Supabase service-role key (server-side only, never exposed to
-- the browser). The Express admin middleware checks profiles.role = 'admin'
-- before allowing any write, independent of these RLS policies.
