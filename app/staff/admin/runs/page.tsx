import { createClient } from '@/lib/supabase/server';
import { AGENTS, type AgentRun } from '../../agents/roster';
import RunsDropdown from '../../agents/RunsDropdown';

export const dynamic = 'force-dynamic';

export default async function RunsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('agent_runs')
    .select('id,agent_name,run_at,trigger,summary,output_ref,needs_human,status')
    .order('run_at', { ascending: false })
    .limit(200);
  const runs = (data ?? []) as AgentRun[];

  const needsHuman = runs.filter((r) => r.needs_human);

  return (
    <main>
      <h1 className="text-2xl font-black text-zinc-100">Run history</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Every agent run, newest first. Pick an agent below to see only its runs. Runs are logged by
        the agents themselves — this page only reads them.
      </p>

      {error ? (
        <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          Run data unavailable — the agent_runs table may not exist yet or is not readable.
        </p>
      ) : (
        <>
          {needsHuman.length > 0 && (
            <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
              {needsHuman.length} run{needsHuman.length === 1 ? '' : 's'} flagged &ldquo;needs
              human&rdquo; — check the summaries below.
            </p>
          )}
          <div className="mt-6">
            <RunsDropdown agents={AGENTS} runs={runs} />
          </div>
          <p className="mt-6 text-xs text-zinc-500">
            Showing up to 200 runs. Older runs stay in the agent_runs table.
          </p>
        </>
      )}
    </main>
  );
}
