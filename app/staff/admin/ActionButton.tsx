'use client';

import { useActionState } from 'react';
import type { ActionResult } from './actions';

/**
 * Small submit button wired to a two-argument Server Action
 * (prevState, formData) via useActionState, so failures show inline
 * instead of failing silently. Used for Mark done / Cancel /
 * Approve / Reject, which all take the row id as a hidden input.
 */
export default function ActionButton({
  action,
  id,
  label,
  pendingLabel = 'Working…',
  className,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  id: string;
  label: string;
  pendingLabel?: string;
  className: string;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  return (
    <span className="inline-block">
      <form action={formAction} className="inline">
        <input type="hidden" name="id" value={id} />
        <button type="submit" disabled={pending} className={className}>
          {pending ? pendingLabel : label}
        </button>
      </form>
      {state.error && (
        <span role="alert" className="ml-2 text-xs text-red-300">
          {state.error}
        </span>
      )}
    </span>
  );
}
