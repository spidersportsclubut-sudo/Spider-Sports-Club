-- ============================================================
-- Spider Sports Club — admin dashboard tables (mission control v2)
-- Copy-paste ready for the Supabase SQL editor (Dashboard → SQL → New query).
-- Creates the two tables behind /staff/admin:
--   public.admin_jobs   — jobs Tsatsu assigns to agents from the dashboard
--   public.admin_drafts — agent drafts waiting for Tsatsu's approve/reject
-- Safe to run twice (IF NOT EXISTS / DROP POLICY IF EXISTS guards).
-- Nothing in these tables can publish, post, send, or move money.
-- Approving a draft only marks it "approved" — the draft is never
-- acted on by itself.
-- ============================================================

create table if not exists public.admin_jobs (
  id           uuid        primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  agent_name   text        not null,
  title        text        not null default '',
  instructions text        not null,
  requested_by text        not null default '',
  status       text        not null default 'queued'
               check (status in ('queued', 'done', 'cancelled'))
);

create index if not exists admin_jobs_status_idx
  on public.admin_jobs (status, created_at desc);

create index if not exists admin_jobs_agent_name_idx
  on public.admin_jobs (agent_name);

create table if not exists public.admin_drafts (
  id           uuid        primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  reviewed_at  timestamptz,
  reviewed_by  text,
  agent_name   text        not null,
  job_id       uuid        references public.admin_jobs (id) on delete set null,
  kind         text        not null default 'draft'
               check (kind in ('post', 'email', 'reply', 'document', 'draft')),
  title        text        not null default '',
  body         text        not null,
  status       text        not null default 'pending'
               check (status in ('pending', 'approved', 'rejected'))
);

create index if not exists admin_drafts_status_idx
  on public.admin_drafts (status, created_at desc);

create index if not exists admin_drafts_agent_name_idx
  on public.admin_drafts (agent_name);

alter table public.admin_jobs enable row level security;
alter table public.admin_drafts enable row level security;

-- Logged-in staff (the admin dashboard, via the session client): full access.
-- The app itself gates the dashboard to the admin email list
-- (see app/staff/admin/lib.ts); RLS is the second layer.
drop policy if exists "authenticated_all" on public.admin_jobs;
create policy "authenticated_all" on public.admin_jobs
  for all to authenticated
  using (true) with check (true);

drop policy if exists "authenticated_all" on public.admin_drafts;
create policy "authenticated_all" on public.admin_drafts
  for all to authenticated
  using (true) with check (true);

-- Workers (Muse + cron workers) hold only the anon key, so they need:
--   * SELECT on admin_jobs — read the queue and pick jobs up.
--   * INSERT on admin_drafts — file a finished draft for approval.
-- Tradeoff: anyone holding the anon key (embedded in the public site JS
-- by design) can read queued jobs and file drafts. Jobs hold Tsatsu's
-- own instructions; drafts hold agent output awaiting approval. Neither
-- table stores personal data, and approving/rejecting stays admin-only
-- (authenticated). Workers NEVER update job status directly — Tsatsu
-- marks a job done/cancelled from the dashboard after the work is filed.
-- Anon inserts are restricted to pending drafts only, so nobody can
-- file a draft that is already "approved".
drop policy if exists "anon_read_queue" on public.admin_jobs;
create policy "anon_read_queue" on public.admin_jobs
  for select to anon
  using (true);

drop policy if exists "anon_file_draft" on public.admin_drafts;
create policy "anon_file_draft" on public.admin_drafts
  for insert to anon
  with check (status = 'pending');
