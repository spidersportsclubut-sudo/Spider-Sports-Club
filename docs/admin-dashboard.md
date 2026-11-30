# Admin Dashboard — mission control v2

Interactive admin dashboard for Tsatsu (Founder) at **`/staff/admin`**.
He sees what the agents did, gives them jobs in plain words, and approves
their drafts — without going through Muse in chat.

**Drafts only, always.** Nothing on the dashboard publishes, posts, sends,
or moves money by itself. Approving a draft only flips its status to
"approved". Every publish/send still needs his explicit tap elsewhere.

## Routes

| Route | What it does |
|---|---|
| `/staff/admin` | Overview: counts, jobs waiting, drafts waiting, how-it-works, agent roster with last-run status |
| `/staff/admin/jobs` | Job form (pick agent + plain-words instructions) + queue, with Mark done / Cancel |
| `/staff/admin/drafts` | Pending drafts with full text + Approve / Reject; already-reviewed list below |
| `/staff/admin/runs` | Run history, newest first, filterable by agent (reuses the public page's `RunsDropdown`) |

The public read-only page `/staff/agents` is unchanged.

## Auth — Supabase Auth, email allowlist (v1: Tsatsu alone)

- Sign-in is the site's existing Supabase Auth email/password flow (`/login`).
  No new provider, no new secrets.
- The gate lives in `app/staff/admin/lib.ts` (`getAdminSession`,
  `isAdminEmail`): the signed-in user's email must be on the allowlist.
- Allowlist: env `SSC_ADMIN_EMAIL` (comma-separated), default
  `tsatsu@spidersportsclub.com` — the address that owns all club forms.
- The layout redirects signed-out users to `/login?next=/staff/admin`;
  signed-in non-admins get a "Not authorized" page. Every Server Action
  re-verifies the session itself.
- **Tsatsu's account:** he creates it himself in the Supabase Dashboard
  (Authentication → Users → Add user) with email
  `tsatsu@spidersportsclub.com` and a password only he knows. No password
  is stored or shared anywhere in this repo.
- Tradeoff: an email allowlist is simple and right for one admin. If more
  staff ever need admin access, replace it with a roles check (the site
  already has a `profiles` table with a `role` column — `admin` exists
  there) instead of growing the email list.

## Data — reads and writes

No service-role key is used anywhere in the app. Everything goes through
the session client (anon key + auth cookies), so RLS applies on top of the
email gate.

| Table | Dashboard reads | Dashboard writes | Workers (anon key) |
|---|---|---|---|
| `agent_runs` (exists) | yes — existing `authenticated_read` policy. No `anon_read` policy needed for admin. | no | insert via `anon_insert` (fixed Nov 13) |
| `admin_jobs` (new) | yes — `authenticated` policy | insert / update status — `authenticated` policy | SELECT only (`anon_read_queue`) — read the queue |
| `admin_drafts` (new) | yes — `authenticated` policy | approve / reject — `authenticated` policy | INSERT only (`anon_file_draft`), pending drafts only |

Migration: `supabase/migrations/0003_admin_jobs_drafts.sql`. Run it in the
Supabase SQL editor (Dashboard → SQL → New query), same as the agent_runs
fix on Nov 13. Pages render a friendly "not set up yet" notice until it runs.

Tradeoff on the anon policies: anyone holding the anon key (embedded in
the public site JS by design) can read queued jobs and file drafts. Jobs
hold Tsatsu's own instructions; drafts hold agent output awaiting
approval. Neither table stores personal data. Approving/rejecting and
changing job status stay admin-only. Anon draft inserts are restricted to
`status = 'pending'`, so nobody can file a pre-approved draft.

## How a queued job gets picked up (v1 — no live runner)

There is deliberately **no live agent-runner** in v1. The dashboard is the
queue; pickup happens outside it:

1. Tsatsu queues a job from `/staff/admin/jobs` (agent + plain-words
   instructions). Status: `queued`.
2. **Muse** (in chat) or a scheduled cron worker reads the queue:
   `GET {SUPABASE_URL}/rest/v1/admin_jobs?status=eq.queued&order=created_at.asc`
   with the anon key (allowed by `anon_read_queue`).
3. The worker runs the matching agent skill from
   `~/workspace/custom-skills/local-ssc-*/SKILL.md` and writes its result:
   - files the finished work as a draft: `POST .../admin_drafts`
     (`agent_name`, `job_id`, `kind`, `title`, `body`, `status: 'pending'`)
     with the anon key (allowed by `anon_file_draft`);
   - logs the run: `bash shared/log-run.sh --agent "<id>" --trigger on-demand
     --summary "..." --status ok` (writes `agent_runs`).
4. Tsatsu approves/rejects the draft in `/staff/admin/drafts`. Approving
   clears it for use — it does not post or send anything.
5. Tsatsu taps **Mark done** on the job in `/staff/admin/jobs`
   (or Cancel). Workers never update job status directly.

**Still needed on the agent side:** a standing pickup step — either a
cron that checks the queue on a schedule, or Muse checking it as part of
the morning routine — plus per-skill instructions to file drafts into
`admin_drafts` (the skills currently deliver results in chat only). Until
that exists, pickup is manual: Tsatsu (or Muse) reads the queue and runs
the job. The dashboard does not pretend otherwise — the overview page says
so in plain words.

## Draft flow — what exists, what is stubbed

- Exists: `admin_drafts` table, filing via anon insert, approve/reject UI
  with reviewer + timestamp recorded, "approved means cleared for use,
  not published" copy throughout.
- Stubbed / not built: the agent-side filing step (see above); no
  "publish this approved draft" action anywhere (by design — that is a
  separate decision per draft type, e.g. posting to Instagram/Facebook
  still goes through the existing approval cards).

## Agent roster — where names come from

`app/staff/agents/roster.ts` is the source of truth: 14 agents with role
and schedule, matching the public mission-control page. The job form
offers exactly those 14.

Note: 7 more agent names appear in the skills' run logging
(`ssc-code-reviewer`, `ssc-deep-research`, `ssc-memory-keeper`,
`ssc-payment-reconciler`, `ssc-registration-calendar`,
`ssc-site-guardian`, `ssc-social-publisher`) but are not on the roster —
they are support/ECC agents, not club-facing. Their runs still show in
Run history. Adding them to the roster (and the job form) is a one-line
change per agent in `roster.ts` when Tsatsu wants it.

## Run it locally

```bash
cd ~/workspace/spider-sports-club
# .env.local already exists locally (NEXT_PUBLIC_SUPABASE_URL +
# NEXT_PUBLIC_SUPABASE_ANON_KEY, gitignored). No service-role key needed.
npm run dev      # http://localhost:3000/staff/admin
npm run build    # production build check
```

Unauthenticated visits to `/staff/admin` redirect to `/login`.
Sign in with the admin account to see the dashboard.

## Go-live checklist (needs Tsatsu's taps)

1. **Run migration 0003** in the Supabase SQL editor
   (`supabase/migrations/0003_admin_jobs_drafts.sql`).
2. **Create the admin account** in the Supabase Dashboard
   (Authentication → Users → Add user, `tsatsu@spidersportsclub.com`,
   password he chooses) — or confirm one already exists.
3. **Deploy:** `git add` + commit + push to `main` → Vercel deploys
   `spidersportsclub.com` automatically. (Not done by the builder —
   deploying goes live and needs his tap.)
4. **Verify on live:** sign in at `spidersportsclub.com/staff/admin`,
   queue a test job, confirm it appears; file a test draft, approve it,
   confirm nothing posts.
5. **Optional, separate decision:** the `anon_read` policy on
   `agent_runs` (one line in `agent_runs.sql`) would make the *public*
   `/staff/agents` page show runs to visitors. The admin dashboard does
   NOT need it — it reads as a logged-in admin.
