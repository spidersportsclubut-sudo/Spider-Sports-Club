'use client';

import { useActionState, useEffect, useRef } from 'react';
import { AGENTS } from '../agents/roster';
import { submitJob, type ActionResult } from './actions';

const initial: ActionResult = { ok: false };

/**
 * Job form: pick an agent, describe the job in plain words.
 * Submits to the admin_jobs queue — the job waits there until the
 * agent system picks it up. Nothing runs on submit.
 */
export default function JobForm() {
  const [state, formAction, pending] = useActionState(submitJob, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div>
        <label htmlFor="agent" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Agent
        </label>
        <select
          id="agent"
          name="agent"
          required
          defaultValue=""
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
        >
          <option value="" disabled>
            Pick an agent…
          </option>
          {AGENTS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} — {a.role}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Short title <span className="font-normal normal-case text-zinc-500">(optional)</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          maxLength={200}
          placeholder="e.g. Draft this week's hype post"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
        />
      </div>

      <div>
        <label
          htmlFor="instructions"
          className="mb-1 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
        >
          What should the agent do?
        </label>
        <textarea
          id="instructions"
          name="instructions"
          required
          minLength={10}
          rows={5}
          placeholder="Describe the job in plain words. The agent files its finished work as a draft for you to approve — nothing goes out on its own."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600"
        />
      </div>

      {state.ok && (
        <p role="status" className="rounded-lg border border-emerald-600/40 bg-emerald-600/10 px-3 py-2 text-sm text-emerald-300">
          Job queued. It waits in the queue until the agent system picks it up.
        </p>
      )}
      {state.error && (
        <p role="alert" className="rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
      >
        {pending ? 'Queuing…' : 'Queue this job'}
      </button>
      <p className="text-center text-xs text-zinc-500">
        Queuing a job does not run the agent yet — it just puts the job on the list.
      </p>
    </form>
  );
}
