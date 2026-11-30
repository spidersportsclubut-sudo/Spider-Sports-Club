import { createClient } from '@/lib/supabase/server';
import { AGENTS } from '../../agents/roster';
import { isMissingTable, type AdminJob } from '../lib';
import { cancelJob, markJobDone } from '../actions';
import ActionButton from '../ActionButton';
import JobForm from '../JobForm';

export const dynamic = 'force-dynamic';

const STATUS_STYLE: Record<string, string> = {
  queued: 'bg-amber-500/15 text-amber-300',
  done: 'bg-emerald-500/15 text-emerald-300',
  cancelled: 'bg-zinc-700/40 text-zinc-400',
};

export default async function JobsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('admin_jobs')
    .select('id,created_at,updated_at,agent_name,title,instructions,requested_by,status')
    .order('created_at', { ascending: false })
    .limit(50);
  const jobs = (data ?? []) as AdminJob[];
  const setupNeeded = isMissingTable(error);
  const agentName = (id: string) => AGENTS.find((a) => a.id === id)?.name ?? id;

  const queued = jobs.filter((j) => j.status === 'queued');
  const finished = jobs.filter((j) => j.status !== 'queued');

  return (
    <main>
      <h1 className="text-2xl font-black text-zinc-100">Give a job</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Pick an agent, describe the job in plain words. It waits in the queue until the agent system
        picks it up — nothing runs the moment you tap the button.
      </p>

      {setupNeeded ? (
        <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          The jobs table is not set up yet. Run{' '}
          <code className="font-mono text-xs">supabase/migrations/0003_admin_jobs_drafts.sql</code>{' '}
          in the Supabase SQL editor to switch it on.
        </p>
      ) : (
        <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <JobForm />
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-bold text-zinc-100">Waiting in the queue ({queued.length})</h2>
        {queued.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">Nothing waiting right now.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {queued.map((j) => (
              <li key={j.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-zinc-100">
                      {agentName(j.agent_name)}
                      {j.title ? ` — ${j.title}` : ''}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                      {j.instructions}
                    </p>
                    <p className="mt-2 text-xs text-zinc-500">
                      Queued {new Date(j.created_at).toLocaleString()}
                      {j.requested_by ? ` · by ${j.requested_by}` : ''}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[j.status]}`}>
                    {j.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton
                    action={markJobDone}
                    id={j.id}
                    label="Mark done"
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  />
                  <ActionButton
                    action={cancelJob}
                    id={j.id}
                    label="Cancel"
                    className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-600/60 hover:text-red-400 disabled:opacity-50"
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {finished.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-zinc-100">Finished ({finished.length})</h2>
          <ul className="mt-3 space-y-2">
            {finished.map((j) => (
              <li key={j.id} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-zinc-300">
                    {agentName(j.agent_name)}
                    {j.title ? ` — ${j.title}` : ''}
                  </p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[j.status]}`}>
                    {j.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Queued {new Date(j.created_at).toLocaleString()} · updated{' '}
                  {new Date(j.updated_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
