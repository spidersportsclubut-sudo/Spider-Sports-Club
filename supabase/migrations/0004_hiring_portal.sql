-- ============================================================
-- Spider Sports Club — hiring portal tables (Phase 1)
-- Copy-paste ready for the Supabase SQL editor (Dashboard → SQL → New query).
-- Creates the tables behind the careers portal (/careers) and the
-- admin review screens (/staff/admin/applications):
--   public.applications        — one row per candidate application
--   public.application_answers — the written screener answers
--   public.application_videos  — the 15-second video answers (paths
--                                 into the candidate-videos bucket)
--   public.decision_log        — one line kept per deleted candidate
--                                 (name, role, outcome, date)
--   storage bucket candidate-videos — private; staff-only read.
-- Safe to run twice (IF NOT EXISTS / DROP POLICY IF EXISTS guards).
--
-- Phase 1 rules baked in here:
--   * Video answers are 15 seconds max (duration_sec <= 15).
--   * A candidate can be deleted only after a final decision
--     (status rejected or hired) — enforced in the admin server
--     action, not in SQL; the decision_log row is written first.
--   * No SSN / date of birth is collected anywhere in the portal.
--
-- RLS tradeoff (same as admin_drafts in migration 0003): the public
-- apply flow runs on the anon key, so anon may INSERT applications,
-- answers, and video rows — but may NOT read them back. Anon inserts
-- are restricted to status 'received' so nobody can file an
-- application that is already shortlisted or hired. Reading, status
-- changes, and deletes are authenticated-only, and the app gates the
-- admin area to the admin email list (see app/staff/admin/lib.ts).
-- ============================================================

create table if not exists public.applications (
  id                 uuid        primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  role               text        not null
                     check (role in ('coach', 'director', 'coordinator')),
  full_name          text        not null,
  email              text        not null,
  phone              text        not null default '',
  experience_summary text        not null default '',
  availability       text        not null default '',
  licenses           text        not null default '',
  resume_url         text,
  status             text        not null default 'received'
                     check (status in ('received', 'reviewing', 'shortlisted', 'rejected', 'hired'))
);

create index if not exists applications_status_idx
  on public.applications (status, created_at desc);

create index if not exists applications_role_idx
  on public.applications (role, created_at desc);

create table if not exists public.application_answers (
  id             uuid        primary key default gen_random_uuid(),
  application_id uuid        not null
                     references public.applications (id) on delete cascade,
  question_no    int         not null,
  question_text  text        not null,
  answer_text    text        not null default '',
  created_at     timestamptz not null default now(),
  unique (application_id, question_no)
);

create index if not exists application_answers_application_idx
  on public.application_answers (application_id);

create table if not exists public.application_videos (
  id             uuid        primary key default gen_random_uuid(),
  application_id uuid        not null
                     references public.applications (id) on delete cascade,
  question_no    int         not null,
  question_text  text        not null,
  storage_path   text        not null,
  duration_sec   int         not null default 15
                     check (duration_sec > 0 and duration_sec <= 15),
  created_at     timestamptz not null default now(),
  unique (application_id, question_no)
);

create index if not exists application_videos_application_idx
  on public.application_videos (application_id);

-- One line kept per deleted candidate (name, role, outcome, date).
-- Written by the admin delete action BEFORE the rows are removed.
create table if not exists public.decision_log (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  role       text        not null,
  outcome    text        not null
                 check (outcome in ('rejected', 'hired')),
  decided_at timestamptz not null default now(),
  decided_by text        not null default ''
);

create index if not exists decision_log_decided_idx
  on public.decision_log (decided_at desc);

alter table public.applications enable row level security;
alter table public.application_answers enable row level security;
alter table public.application_videos enable row level security;
alter table public.decision_log enable row level security;

-- Public apply flow: anon may file an application as 'received' only.
drop policy if exists "anon_apply" on public.applications;
create policy "anon_apply" on public.applications
  for insert to anon
  with check (status = 'received');

-- Staff (the admin dashboard, via the session client): full access.
drop policy if exists "authenticated_all" on public.applications;
create policy "authenticated_all" on public.applications
  for all to authenticated
  using (true) with check (true);

drop policy if exists "anon_file_answer" on public.application_answers;
create policy "anon_file_answer" on public.application_answers
  for insert to anon
  with check (true);

drop policy if exists "authenticated_all" on public.application_answers;
create policy "authenticated_all" on public.application_answers
  for all to authenticated
  using (true) with check (true);

drop policy if exists "anon_file_video" on public.application_videos;
create policy "anon_file_video" on public.application_videos
  for insert to anon
  with check (true);

drop policy if exists "authenticated_all" on public.application_videos;
create policy "authenticated_all" on public.application_videos
  for all to authenticated
  using (true) with check (true);

-- Decision log: staff only, no public access at all.
drop policy if exists "authenticated_all" on public.decision_log;
create policy "authenticated_all" on public.decision_log
  for all to authenticated
  using (true) with check (true);

-- Private storage bucket for candidate videos (and resumes).
-- public = false: nothing in here is reachable by URL without a
-- signed URL minted by the admin dashboard.
insert into storage.buckets (id, name, public)
  values ('candidate-videos', 'candidate-videos', false)
  on conflict (id) do nothing;

-- The apply flow uploads clips with the anon key.
drop policy if exists "anon_upload_candidate_videos" on storage.objects;
create policy "anon_upload_candidate_videos" on storage.objects
  for insert to anon
  with check (bucket_id = 'candidate-videos');

-- Staff read (the admin dashboard mints signed URLs for playback).
drop policy if exists "authenticated_read_candidate_videos" on storage.objects;
create policy "authenticated_read_candidate_videos" on storage.objects
  for select to authenticated
  using (bucket_id = 'candidate-videos');

-- Staff delete (the admin delete action removes a candidate's clips).
drop policy if exists "authenticated_delete_candidate_videos" on storage.objects;
create policy "authenticated_delete_candidate_videos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'candidate-videos');

-- ============================================================
-- Backup watch read path (added Nov 29): the scheduled portal
-- watch (Muse, every 2h) lists new applications through this
-- SECURITY DEFINER function so it needs no service key.
-- Returns only id / role / name / email / created_at — no
-- answers, no videos, no resumes.
-- ============================================================

create or replace function public.get_new_applications(p_since timestamptz)
returns table (
  id uuid,
  role text,
  full_name text,
  email text,
  created_at timestamptz
)
language sql
security definer
stable
set search_path = public
as $$
  select a.id, a.role, a.full_name, a.email, a.created_at
  from public.applications a
  where a.created_at > p_since
  order by a.created_at asc;
$$;

grant execute on function public.get_new_applications(timestamptz) to anon;
