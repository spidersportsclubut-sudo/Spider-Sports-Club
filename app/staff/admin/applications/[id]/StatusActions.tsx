'use client';

import { useActionState } from 'react';
import { APPLICATION_STATUSES, STATUS_LABELS } from '@/lib/hiring/questions';
import { setApplicationStatus, type ActionResult } from '../actions';

const initial: ActionResult = { ok: false };

/**
 * Status buttons for one application. Every change goes through the
 * admin server action (session re-verified there). Moving a candidate
 * to shortlisted / rejected / hired is a status change only — the
 * Conductor's draft recommendation lives in the detail view, and
 * Tsatsu makes the final call.
 */
export default function StatusActions({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: string;
}) {
  const [state, formAction, pending] = useActionState(setApplicationStatus, initial);

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {APPLICATION_STATUSES.filter((s) => s !== currentStatus)
          .map((status) => (
            <form key={status} action={formAction}>
              <input type="hidden" name="id" value={applicationId} />
              <input type="hidden" name="status" value={status} />
              <button
                type="submit"
                disabled={pending}
                className="rounded-lg border border-zinc-700 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                Mark {STATUS_LABELS[status]}
              </button>
            </form>
          ))}
      </div>
      {state.ok && (
        <p role="status" className="mt-3 rounded-lg border border-emerald-600/40 bg-emerald-600/10 px-3 py-2 text-sm text-emerald-300">
          Status updated.
        </p>
      )}
      {state.error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}
    </div>
  );
}
