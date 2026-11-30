'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { FINAL_STATUSES, type ApplicationStatus } from '@/lib/hiring/questions';
import { getAdminSession, isMissingTable } from '../lib';

export type ActionResult = { ok: boolean; error?: string };

const APPLICATION_PATHS = ['/staff/admin', '/staff/admin/applications'];

function revalidateApplications() {
  for (const p of APPLICATION_PATHS) revalidatePath(p);
}

const STATUSES: ApplicationStatus[] = [
  'received',
  'reviewing',
  'shortlisted',
  'rejected',
  'hired',
];

function isStatus(value: string): value is ApplicationStatus {
  return (STATUSES as string[]).includes(value);
}

/**
 * Move an application to a new status. Admin-only; re-verifies the
 * session itself. Draft recommendation only lives in the detail view —
 * nothing here scores a candidate or decides a hire on its own.
 */
export async function setApplicationStatus(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    return { ok: false, error: 'Sign in as the club admin first.' };
  }
  const id = String(formData.get('id') ?? '').trim();
  const status = String(formData.get('status') ?? '').trim();
  if (!id || !isStatus(status)) {
    return { ok: false, error: 'Missing application or status.' };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from('applications')
    .update({ status })
    .eq('id', id);
  if (error) {
    if (isMissingTable(error)) {
      return {
        ok: false,
        error: 'The hiring tables are not set up yet — run migration 0004 in the Supabase SQL editor first.',
      };
    }
    return { ok: false, error: 'Could not update the status. Try again.' };
  }
  revalidateApplications();
  return { ok: true };
}

/**
 * Delete a candidate — only after a final decision (rejected or hired).
 * Writes the one-line decision_log record FIRST (name, role, outcome,
 * date), then removes the candidate's videos/resume from Storage, then
 * deletes the application row (answers + video rows cascade).
 */
export async function deleteApplication(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    return { ok: false, error: 'Sign in as the club admin first.' };
  }
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return { ok: false, error: 'Missing application.' };
  const supabase = await createClient();

  const { data: app, error: fetchError } = await supabase
    .from('applications')
    .select('id, role, full_name, status, resume_url')
    .eq('id', id)
    .single();
  if (fetchError || !app) {
    if (isMissingTable(fetchError)) {
      return { ok: false, error: 'The hiring tables are not set up yet.' };
    }
    return { ok: false, error: 'Could not find that application.' };
  }
  if (!(FINAL_STATUSES as string[]).includes(app.status)) {
    return {
      ok: false,
      error: 'Delete only after a final decision — mark the candidate rejected or hired first.',
    };
  }

  // 1. Keep the one-line record.
  const { error: logError } = await supabase.from('decision_log').insert({
    name: app.full_name,
    role: app.role,
    outcome: app.status,
    decided_by: session.user.email ?? '',
  });
  if (logError) {
    return { ok: false, error: 'Could not write the decision record. Nothing was deleted.' };
  }

  // 2. Remove the candidate's files from Storage (videos + resume).
  const { data: videos } = await supabase
    .from('application_videos')
    .select('storage_path')
    .eq('application_id', id);
  const paths = [
    ...(videos ?? []).map((v: { storage_path: string }) => v.storage_path),
    ...(app.resume_url ? [app.resume_url as string] : []),
  ];
  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from('candidate-videos')
      .remove(paths);
    if (storageError) {
      return {
        ok: false,
        error: `Decision recorded, but the videos could not be removed from storage (${storageError.message}). The application was NOT deleted — try again.`,
      };
    }
  }

  // 3. Delete the application (answers + video rows cascade).
  const { error: deleteError } = await supabase
    .from('applications')
    .delete()
    .eq('id', id);
  if (deleteError) {
    return { ok: false, error: 'Could not delete the application. Try again.' };
  }
  revalidateApplications();
  return { ok: true };
}
