import { createClient } from '@/lib/supabase/server';
import { AGENTS } from '../../agents/roster';
import { isMissingTable, type AdminDraft } from '../lib';
import { approveDraft, rejectDraft } from '../actions';
import ActionButton from '../ActionButton';

export const dynamic = 'force-dynamic';

const KIND_LABEL: Record<string, string> = {
  post: 'Social post',
  email: 'Email',
  reply: 'Reply',
  document: 'Document',
  draft: 'Draft',
};

export default async function DraftsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('admin_drafts')
    .select('id,created_at,reviewed_at,reviewed_by,agent_name,job_id,kind,title,body,status')
    .order('created_at', { ascending: false })
    .limit(50);
  const drafts = (data ?? []) as AdminDraft[];
  const setupNeeded = isMissingTable(error);
  const agentName = (id: string) => AGENTS.find((a) => a.id === id)?.name ?? id;

  const pending = drafts.filter((d) => d.status === 'pending');
  const reviewed = drafts.filter((d) => d.status !== 'pending');

  return (
    <main>
      <h1 className="text-2xl font-black text-zinc-100">Drafts to approve</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Agent work lands here for your tap. Approving only clears a draft for use — it never posts,
        sends, or publishes anything by itself. Nothing leaves this page until you decide what to do
        with it.
      </p>

      {setupNeeded && (
        <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          The drafts table is not set up yet. Run{' '}
          <code className="font-mono text-xs">supabase/migrations/0003_admin_jobs_drafts.sql</code>{' '}
          in the Supabase SQL editor to switch it on.
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold text-zinc-100">Waiting for your tap ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">
            No drafts waiting. When an agent finishes a job, its draft shows up here.
          </p>
        ) : (
          <ul className="mt-3 space-y-4">
            {pending.map((d) => (
              <li key={d.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-zinc-100">
                      {agentName(d.agent_name)} · {KIND_LABEL[d.kind] ?? d.kind}
                      {d.title ? ` — ${d.title}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Filed {new Date(d.created_at).toLocaleString()}
                      {d.job_id ? ` · from job ${d.job_id.slice(0, 8)}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300">
                    pending
                  </span>
                </div>
                <div className="mt-3 whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm leading-relaxed text-zinc-200">
                  {d.body}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton
                    action={approveDraft}
                    id={d.id}
                    label="Approve"
                    pendingLabel="Approving…"
                    className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  />
                  <ActionButton
                    action={rejectDraft}
                    id={d.id}
                    label="Reject"
                    pendingLabel="Rejecting…"
                    className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-red-600/60 hover:text-red-400 disabled:opacity-50"
                  />
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Approve means &ldquo;cleared for use&rdquo; — the draft still does not post or send
                  itself.
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {reviewed.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-zinc-100">Already reviewed ({reviewed.length})</h2>
          <ul className="mt-3 space-y-2">
            {reviewed.map((d) => (
              <li key={d.id} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-zinc-300">
                    {agentName(d.agent_name)} · {KIND_LABEL[d.kind] ?? d.kind}
                    {d.title ? ` — ${d.title}` : ''}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                      d.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-red-500/15 text-red-300'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Filed {new Date(d.created_at).toLocaleString()}
                  {d.reviewed_at ? ` · reviewed ${new Date(d.reviewed_at).toLocaleString()}` : ''}
                  {d.reviewed_by ? ` by ${d.reviewed_by}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
