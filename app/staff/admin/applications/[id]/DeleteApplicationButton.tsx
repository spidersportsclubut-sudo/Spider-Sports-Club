'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteApplication, type ActionResult } from '../actions';

const initial: ActionResult = { ok: false };

/**
 * Delete a candidate — two taps, on purpose. The first tap arms the
 * confirm; the second submits. The server action writes the one-line
 * decision_log record first, then removes videos from Storage, then
 * deletes the application. Only final decisions (rejected / hired)
 * can be deleted — enforced in the server action as well.
 */
export default function DeleteApplicationButton({
  applicationId,
  isFinal,
  fullName,
}: {
  applicationId: string;
  isFinal: boolean;
  fullName: string;
}) {
  const [state, formAction, pending] = useActionState(deleteApplication, initial);
  const [armed, setArmed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state.ok) router.push('/staff/admin/applications');
  }, [state.ok, router]);

  if (!isFinal) {
    return (
      <button
        type="button"
        disabled
        title="Delete unlocks after a final decision"
        className="cursor-not-allowed rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-500"
      >
        Delete candidate
      </button>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
    >
      <input type="hidden" name="id" value={applicationId} />
      <button
        type="submit"
        disabled={pending}
        className={`rounded-lg px-4 py-2.5 text-sm font-bold text-white transition disabled:opacity-50 ${
          armed ? 'bg-red-700 hover:bg-red-600' : 'bg-red-600 hover:bg-red-500'
        }`}
      >
        {pending
          ? 'Deleting…'
          : armed
            ? `Tap again to delete ${fullName} — answers and videos go too`
            : 'Delete candidate'}
      </button>
      {armed && !pending && (
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="ml-2 rounded-lg border border-zinc-700 px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800"
        >
          Cancel
        </button>
      )}
      {state.error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}
    </form>
  );
}
