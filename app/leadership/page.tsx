import Image from 'next/image'
import { DIRECTOR_INDEED_URL, FORM_LINKS } from '@/lib/data'

export const metadata = {
  title: 'Leadership | Spider Sports Club',
  description:
    'Open leadership roles at Spider Sports Club: Club Director, Club Chairman, Board Member, Coordinator, and Coach. No names yet — these are the roles we are hiring for.',
}

const ROLES = [
  {
    title: 'Club Director',
    status: 'Now hiring',
    detail:
      'The person who runs the club day to day. First job: find the coaches and fill the teams in Salt Lake County, getting people into their roles — the Handbook, code of conduct, curriculum, and payment setup are already built.',
    form: FORM_LINKS.director,
    formLabel: 'Apply — Director form',
    extra: {
      href: DIRECTOR_INDEED_URL,
      label: 'View the Indeed posting',
    },
  },
  {
    title: 'Club Chairman',
    status: 'Now hiring',
    detail:
      'Guides our nonprofit mission and stands up for this community, alongside the Board.',
    form: FORM_LINKS.chairman,
    formLabel: 'Apply — Chairman form',
  },
  {
    title: 'Board Member',
    status: 'Volunteer',
    detail:
      'Guides the nonprofit mission and stands up for the community. A volunteer role for neighbors who want to give something back.',
    form: FORM_LINKS.board,
    formLabel: 'Apply — Board Member form',
  },
  {
    title: 'Coordinator',
    status: 'Now hiring',
    detail:
      'Operations and community outreach — the person who helps families hear about the club and keeps the club running.',
    form: FORM_LINKS.coordinator,
    formLabel: 'Apply — Coordinator form',
  },
  {
    title: 'Coach',
    status: 'Now hiring',
    detail:
      'One dedicated coach per team, max 18 players — a coach who cares more about player development than winning trophies.',
    form: FORM_LINKS.coach,
    formLabel: 'Apply — Coach form',
  },
]

export default function LeadershipPage() {
  return (
    <div className="bg-zinc-950">
      {/* Page hero */}
      <section className="border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.14),transparent_60%)]">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            Leadership
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Who runs the club
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-300">
            These are the roles we are hiring for right now. No names yet —
            that could be you.
          </p>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((role) => (
            <div
              key={role.title}
              className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <div className="flex items-center gap-4">
                <Image
                  src="/images/ssc-spider-mark-red-2026-11-14.webp"
                  width={1616}
                  height={1296}
                  alt=""
                  aria-hidden
                  className="h-14 w-14 shrink-0 rounded-full border border-zinc-700 object-cover"
                />
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {role.title}
                  </h2>
                  <p className="mt-0.5 text-sm font-semibold uppercase tracking-widest text-red-500">
                    {role.status}
                  </p>
                </div>
              </div>
              <p className="mt-4 flex-1 leading-relaxed text-zinc-300">
                {role.detail}
              </p>
              <div className="mt-6 space-y-2">
                <a
                  href={role.form}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-red-700"
                >
                  {role.formLabel}
                </a>
                {role.extra && (
                  <a
                    href={role.extra.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-md border border-zinc-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-800"
                  >
                    {role.extra.label}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            You don&apos;t need a fancy title
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-zinc-300">
            You could be a college student studying sports who wants this as a
            career. A working professional. A parent. Someone retired with
            something to give. If you&apos;ve got the heart for it, we want to
            talk to you.
          </p>
          <p className="mt-4 text-sm text-zinc-400">
            Spider Sports Club was founded by Isaac Tsatsu Acolatse
            (SpiderVybz).
          </p>
        </div>
      </section>
    </div>
  )
}
