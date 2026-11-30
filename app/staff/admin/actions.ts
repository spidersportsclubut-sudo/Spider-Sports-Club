'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { AGENTS } from '../agents/roster';
import { getAdminSession, isMissingTable } from './lib';

/**
 * Server Actions for /staff/admin. Every action re-verifies the admin
 * session itself — never trust that the form only rendered on an
 * authenticated page. All writes go through the session client, so RLS
 * (authenticated-only) applies on top of the email gate.
 *
 * DRAFTS ONLY: nothing here publishes, posts, sends, or moves money.
 * Approving a draft only flips its status to "approved" — the draft
 * itself is never acted on by the dashboard.
 */

export type ActionResult = { ok: boolean; error?: string };

const ADMIN_PATHS = ['/staff/admin', '/staff/admin/jobs', '/staff/admin/drafts', '/staff/admin/runs'];

function revalidateAdmin() {
  for (const p of ADMIN_PATHS) revalidatePath(p);
}

export async function submitJob(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    return { ok: false, error: 'Sign in as the club admin first.' };
  }
  const agentName = String(formData.get('agent') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();
  const instructions = String(formData.get('instructions') ?? '').trim();
  if (!AGENTS.some((a) => a.id === agentName)) {
    return { ok: false, error: 'Pick an agent from the list.' };
  }
  if (instructions.length < 10) {
    return { ok: false, error: 'Write a few words about the job — at least 10 characters.' };
  }
  const supabase = await createClient();
  const { error } = await supabase.from('admin_jobs').insert({
    agent_name: agentName,
    title: title.slice(0, 200),
    instructions,
    requested_by: session.user.email ?? '',
  });
  if (error) {
    if (isMissingTable(error)) {
      return {
        ok: false,
        error: 'The jobs table is not set up yet — run migration 0003 in the Supabase SQL editor first.',
      };
    }
    return { ok: false, error: 'Could not save the job. Try again.' };
  }
  revalidateAdmin();
  return { ok: true };
}

async function setJobStatus(formData: FormData, status: 'done' | 'cancelled'): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    return { ok: false, error: 'Sign in as the club admin first.' };
  }
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return { ok: false, error: 'Missing job.' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('admin_jobs')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'queued');
  if (error) {
    if (isMissingTable(error)) {
      return { ok: false, error: 'The jobs table is not set up yet.' };
    }
    return { ok: false, error: 'Could not update the job. Try again.' };
  }
  revalidateAdmin();
  return { ok: true };
}

export async function markJobDone(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return setJobStatus(formData, 'done');
}

export async function cancelJob(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return setJobStatus(formData, 'cancelled');
}

async function reviewDraft(formData: FormData, status: 'approved' | 'rejected'): Promise<ActionResult> {
  const session = await getAdminSession();
  if (!session.configured || !session.user || !session.isAdmin) {
    return { ok: false, error: 'Sign in as the club admin first.' };
  }
  const id = String(formData.get('id') ?? '').trim();
  if (!id) return { ok: false, error: 'Missing draft.' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('admin_drafts')
    .update({
      status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: session.user.email ?? '',
    })
    .eq('id', id)
    .eq('status', 'pending');
  if (error) {
    if (isMissingTable(error)) {
      return { ok: false, error: 'The drafts table is not set up yet.' };
    }
    return { ok: false, error: 'Could not update the draft. Try again.' };
  }
  revalidateAdmin();
  return { ok: true };
}

export async function approveDraft(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return reviewDraft(formData, 'approved');
}

export async function rejectDraft(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return reviewDraft(formData, 'rejected');
}
