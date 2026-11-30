import { createClient } from '@/lib/supabase/server';

/**
 * Admin access for /staff/admin (mission control v2).
 *
 * Auth choice: Supabase Auth (email + password) — the stack the site
 * already uses for /login and /dashboard. No new provider, no new
 * secrets. v1 is Tsatsu alone: the gate is an email allowlist so no
 * roles table or staff invite flow is needed yet.
 *
 * Set SSC_ADMIN_EMAIL (comma-separated) to change who is admin.
 * Default: tsatsu@spidersportsclub.com — the address that owns all
 * club forms. He signs in with the password he sets for that account
 * in the Supabase Dashboard (Authentication → Users → Add user).
 *
 * The layout and every Server Action call this. RLS on admin_jobs /
 * admin_drafts (authenticated-only writes) is the second layer.
 */

export function adminEmails(): string[] {
  const raw = process.env.SSC_ADMIN_EMAIL ?? 'tsatsu@spidersportsclub.com';
  return raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

export type AdminSession =
  | { configured: true; user: { id: string; email: string | null } | null; isAdmin: boolean }
  | { configured: false; user: null; isAdmin: false };

/**
 * Current session for the admin area. Throws only when Supabase is not
 * configured at all (missing env vars) — callers show SetupNotice then.
 */
export async function getAdminSession(): Promise<AdminSession> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user ?? null;
  return {
    configured: true,
    user: user ? { id: user.id, email: user.email ?? null } : null,
    isAdmin: isAdminEmail(user?.email),
  };
}

/** A row in public.admin_jobs. */
export type AdminJob = {
  id: string;
  created_at: string;
  updated_at: string;
  agent_name: string;
  title: string;
  instructions: string;
  requested_by: string;
  status: 'queued' | 'done' | 'cancelled';
};

/** A row in public.admin_drafts. */
export type AdminDraft = {
  id: string;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  agent_name: string;
  job_id: string | null;
  kind: 'post' | 'email' | 'reply' | 'document' | 'draft';
  title: string;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
};

/** True when a Supabase error means the table does not exist yet. */
export function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST205' ||
    /relation .* does not exist/i.test(error.message ?? '') ||
    /Could not find the table/i.test(error.message ?? '')
  );
}
