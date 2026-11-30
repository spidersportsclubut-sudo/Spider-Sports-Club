import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getAdminSession } from './lib';
import { SignOutButton } from '@/components/dashboard/SignOutButton';
import { SetupNotice } from '@/components/dashboard/SetupNotice';
import { CLUB } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard | Spider Sports Club',
  robots: { index: false, follow: false },
};

const NAV = [
  { href: '/staff/admin', label: 'Overview' },
  { href: '/staff/admin/applications', label: 'Applications' },
  { href: '/staff/admin/jobs', label: 'Give a job' },
  { href: '/staff/admin/drafts', label: 'Drafts to approve' },
  { href: '/staff/admin/runs', label: 'Run history' },
];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-xl">{children}</div>
    </div>
  );
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let session;
  try {
    session = await getAdminSession();
  } catch {
    return (
      <Shell>
        <SetupNotice />
      </Shell>
    );
  }

  if (!session.user) redirect('/login?next=/staff/admin');

  if (!session.isAdmin) {
    return (
      <Shell>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
          <h2 className="text-xl font-bold text-zinc-100">Not authorized</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            This dashboard is for the club admin only. You are signed in as{' '}
            <span className="font-semibold text-zinc-200">{session.user.email}</span>.
            If that should be an admin account, ask the club admin to add it.
          </p>
          <div className="mx-auto mt-6 max-w-xs">
            <SignOutButton />
          </div>
          <p className="mt-4 text-xs text-zinc-500">
            <Link href="/staff/agents" className="underline hover:text-zinc-300">
              ← Back to the public mission-control page
            </Link>
          </p>
        </div>
      </Shell>
    );
  }

  const navLink =
    'block rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Mobile top bar */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/staff/admin" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-sm font-black text-white">
              S
            </span>
            <span className="text-sm font-bold">
              {CLUB.shortName} <span className="text-red-600">Admin</span>
            </span>
          </Link>
          <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
            {session.user.email}
          </span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`${navLink} whitespace-nowrap`}>
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-zinc-800 bg-zinc-900/60 md:flex">
        <div className="border-b border-zinc-800 p-5">
          <Link href="/staff/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-lg font-black text-white shadow-lg shadow-red-600/30">
              S
            </span>
            <div>
              <p className="text-sm font-bold leading-tight">
                {CLUB.shortName} <span className="text-red-600">Admin</span>
              </p>
              <p className="text-xs text-zinc-500">{CLUB.name}</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Mission control
          </p>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={navLink}>
              {n.label}
            </Link>
          ))}
          <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Public
          </p>
          <Link href="/staff/agents" className={navLink}>
            Agent mission control
          </Link>
        </nav>

        <div className="border-t border-zinc-800 p-4">
          <p className="mb-3 truncate text-xs text-zinc-500">
            Signed in as {session.user.email}
          </p>
          <SignOutButton />
        </div>
      </aside>

      {/* Page content */}
      <main className="md:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <p className="mb-6 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
            Drafts only — nothing here publishes, posts, sends, or moves money by itself.
            Every publish or send needs your explicit tap.
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}
