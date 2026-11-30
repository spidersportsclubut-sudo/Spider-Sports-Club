import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatus,
} from '@/lib/hiring/questions';
import { isMissingTable } from '../lib';

export const dynamic = 'force-dynamic';

export type ApplicationRow = {
  id: string;
  created_at: string;
  role: string;
  full_name: string;
  email: string;
  phone: string;
  status: ApplicationStatus;
};

const ROLE_LABELS: Record<string, string> = {
  coach: 'Youth Soccer Coach',
  director: 'Club Director',
  coordinator: 'Club Coordinator',
};

function isStatus(value: string | undefined): value is ApplicationStatus {
  return !!value && (APPLICATION_STATUSES as readonly string[]).includes(value);
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter: ApplicationStatus | null = isStatus(status) ? status : null;
  const supabase = await createClient();

  const countsRes = await supabase
    .from('applications')
    .select('status');
  const counts: Record<string, number> = {};
  for (const row of (countsRes.data ?? []) as { status: string }[]) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  const setupNeeded = isMissingTable(countsRes.error);

  let query = supabase
    .from('applications')
    .select('id, created_at, role, full_name, email, phone, status')
    .order('created_at', { ascending: false })
    .limit(100);
  if (filter) query = query.eq('status', filter);
  const { data, error } = await query;
  const applications = (data ?? []) as ApplicationRow[];

  return (
    <main>
      <h1 className="text-2xl font-black text-zinc-100">Applications</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Candidates who applied on the club website. Review answers and videos here —
        the Interview Conductor drafts the score, you decide.
      </p>

      {setupNeeded && (
        <p className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          The hiring tables are not set up yet. Run{' '}
          <code className="font-mono text-xs">supabase/migrations/0004_hiring_portal.sql</code>{' '}
          in the Supabase SQL editor to switch them on.
        </p>
      )}

      {/* Status filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/staff/admin/applications"
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            !filter ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          All ({Object.values(counts).reduce((a, b) => a + b, 0)})
        </Link>
        {APPLICATION_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/staff/admin/applications?status=${s}`}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              filter === s ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {STATUS_LABELS[s]} ({counts[s] ?? 0})
          </Link>
        ))}
      </div>

      {error && !setupNeeded && (
        <p className="mt-4 rounded-lg border border-red-600/40 bg-red-600/10 p-3 text-sm text-red-300">
          Could not load applications. Try again.
        </p>
      )}

      {applications.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">
          No applications{filter ? ` with status “${STATUS_LABELS[filter]}”` : ''} yet.
          New ones land here the moment a candidate applies on the careers page.
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {applications.map((app) => (
            <li key={app.id}>
              <Link
                href={`/staff/admin/applications/${app.id}`}
                className="block rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-600"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-zinc-100">{app.full_name}</p>
                  <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                    {STATUS_LABELS[app.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400">
                  {ROLE_LABELS[app.role] ?? app.role} · {app.email}
                  {app.phone ? ` · ${app.phone}` : ''}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Applied {new Date(app.created_at).toLocaleString()}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
