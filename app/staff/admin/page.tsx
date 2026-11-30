import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { AGENTS, type AgentRun } from '../agents/roster';
import AgentCard from '../agents/AgentCard';
import { isMissingTable, type AdminDraft, type AdminJob } from './lib';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [runsRes, jobsRes, draftsRes, applicationsRes] = await Promise.all([
    supabase
      .from('agent_runs')
      .select('id,agent_name,run_at,trigger,summary,output_ref,needs_human,status')
      .order('run_at', { ascending: false })
      .limit(120),
    supabase
      .from('admin_jobs')
      .select('id,created_at,updated_at,agent_name,title,instructions,requested_by,status')
      .eq('status', 'queued')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('admin_drafts')
      .select('id,created_at,reviewed_at,reviewed_by,agent_name,job_id,kind,title,body,status')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('applications')
      .select('id, status')
      .eq('status', 'received'),
  ]);

  const runs = (runsRes.data ?? []) as AgentRun[];
  const runsNotice = runsRes.error
    ? 'Run data unavailable — the agent_runs table may not exist yet or is not readable.'
    : null;
  const jobs = (jobsRes.data ?? []) as AdminJob[];
  const jobsSetupNeeded = isMissingTable(jobsRes.error);
  const drafts = (draftsRes.data ?? []) as AdminDraft[];
  const draftsSetupNeeded = isMissingTable(draftsRes.error);
  const newApplications = (applicationsRes.data ?? []) as { id: string }[];
  const applicationsSetupNeeded = isMissingTable(applicationsRes.error);

  const latest: Record<string, AgentRun> = {};
  for (const r of runs) {
    if (!latest[r.agent_name]) latest[r.agent_name] = r;
  }
  const agentName = (id: string) => AGENTS.find((a) => a.id === id)?.name ?? id;

  return (
    <main>
      <h1 className="text-2xl font-black text-zinc-100">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-400">
        {AGENTS.length} club agents · see what they did, give them jobs, approve their drafts.
      </p>

      {(jobsSetupNeeded || draftsSetupNeeded) && (
        <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          The jobs/drafts tables are not set up yet. Run{' '}
          <code className="font-mono text-xs">supabase/migrations/0003_admin_jobs_drafts.sql</code>{' '}
          in the Supabase SQL editor to switch them on.
        </p>
      )}

      {/* At-a-glance counts */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center">
          <p className="text-2xl font-black text-zinc-100">{jobs.length}</p>
          <p className="text-xs text-zinc-400">Jobs waiting</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center">
          <p className="text-2xl font-black text-zinc-100">{drafts.length}</p>
          <p className="text-xs text-zinc-400">Drafts to approve</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center">
          <p className="text-2xl font-black text-zinc-100">{runs.length}</p>
          <p className="text-xs text-zinc-400">Recent runs</p>
        </div>
        <Link
          href="/staff/admin/applications"
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-center transition hover:border-zinc-600"
        >
          <p className="text-2xl font-black text-zinc-100">
            {applicationsSetupNeeded ? '—' : newApplications.length}
          </p>
          <p className="text-xs text-zinc-400">New applications →</p>
        </Link>
      </div>

      {/* Jobs waiting */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-100">Jobs waiting</h2>
          <Link href="/staff/admin/jobs" className="text-sm font-semibold text-red-400 hover:text-red-300">
            Give a job →
          </Link>
        </div>
        {jobs.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">
            No jobs waiting. Pick an agent and describe a job in plain words.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {jobs.map((j) => (
              <li key={j.id} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-sm">
                <p className="font-semibold text-zinc-100">
                  {agentName(j.agent_name)}
                  {j.title ? ` — ${j.title}` : ''}
                </p>
                <p className="mt-1 line-clamp-2 text-zinc-400">{j.instructions}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Queued {new Date(j.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Drafts to approve */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-100">Drafts to approve</h2>
          <Link href="/staff/admin/drafts" className="text-sm font-semibold text-red-400 hover:text-red-300">
            Review drafts →
          </Link>
        </div>
        {drafts.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">
            No drafts waiting. When an agent finishes a job, its draft lands here for your tap.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {drafts.map((d) => (
              <li key={d.id} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-sm">
                <p className="font-semibold text-zinc-100">
                  {agentName(d.agent_name)} · {d.kind}
                  {d.title ? ` — ${d.title}` : ''}
                </p>
                <p className="mt-1 line-clamp-2 text-zinc-400">{d.body}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Filed {new Date(d.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* How jobs get done */}
      <section className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <h2 className="text-lg font-bold text-zinc-100">How jobs get done</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-zinc-400">
          <li>You pick an agent and describe the job in plain words. The job waits in the queue.</li>
          <li>Muse (or a scheduled worker) reads the queue, runs the agent&apos;s skill, and files the finished draft here — plus a run log.</li>
          <li>You approve or reject the draft. Approving only clears it for use — it never posts or sends anything by itself.</li>
          <li>When the work is done, mark the job done from the Jobs page.</li>
        </ol>
        <p className="mt-2 text-sm text-zinc-500">
          There is no live agent-runner yet: queued jobs are picked up through chat/cron, not by this
          page. See <code className="font-mono text-xs">docs/admin-dashboard.md</code> for the full flow.
        </p>
      </section>

      {/* Agent roster */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-zinc-100">Your agents</h2>
        {runsNotice && (
          <p className="mt-3 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
            {runsNotice}
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map((a) => (
            <AgentCard key={a.id} agent={a} lastRun={latest[a.id] ?? null} />
          ))}
        </div>
      </section>
    </main>
  );
}
