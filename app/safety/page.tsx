import Link from 'next/link'

export const metadata = {
  title: 'Safety | Spider Sports Club',
  description:
    'How Spider Sports Club keeps young players safe: background checks for all coaches and staff, supervised sessions, and a clear way to raise a concern.',
}

const COMMITMENTS = [
  {
    title: 'Background checks for everyone',
    detail:
      'Every coach and staff member must pass a background check before working with players. No exceptions.',
  },
  {
    title: 'One dedicated coach per team',
    detail:
      'Teams are capped at 18 players with one dedicated coach, so no player is left unsupervised or lost in the numbers.',
  },
  {
    title: 'Character is the standard',
    detail:
      'We coach with empathy, dignity, integrity, and grace — developing players as people first and athletes second. That standard applies to every adult in the club.',
  },
  {
    title: 'Concerns are taken seriously',
    detail:
      'Any concern about a player\u2019s safety or wellbeing is taken seriously and followed up. See below for how to raise one.',
  },
]

export default function SafetyPage() {
  return (
    <div className="bg-zinc-950">
      {/* Page hero */}
      <section className="border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.14),transparent_60%)]">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            Safety
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Every child safe, every session
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-300">
            Parents trust us with their children. We take that seriously —
            here is what we do about it.
          </p>
        </div>
      </section>

      {/* Commitments */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-4 sm:grid-cols-2">
          {COMMITMENTS.map((item, i) => (
            <div
              key={item.title}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-8"
            >
              <span className="text-4xl font-extrabold text-red-600">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h2 className="mt-3 text-xl font-bold text-white">
                {item.title}
              </h2>
              <p className="mt-2 leading-relaxed text-zinc-300">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Raise a concern */}
        <div className="mt-12 rounded-2xl border border-zinc-800 bg-red-600 p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Raise a concern
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-red-100">
            If you have a concern about a player&apos;s safety or wellbeing,
            or about the conduct of any coach, volunteer, or adult in the
            club, please contact us straight away. You can also speak to the
            Club Director once appointed — see our{' '}
            <Link
              href="/leadership"
              className="font-semibold text-white underline underline-offset-4"
            >
              Leadership page
            </Link>
            .
          </p>
          <p className="mt-4 text-red-100">
            Email{' '}
            <a
              href="mailto:info@spidersportsclub.com"
              className="font-semibold text-white underline underline-offset-4"
            >
              info@spidersportsclub.com
            </a>{' '}
            or call (385) 842-1794.
          </p>
        </div>

        <p className="mt-8 text-sm text-zinc-400">
          Questions about the club in general? See our{' '}
          <Link
            href="/faq"
            className="font-medium text-white underline underline-offset-4"
          >
            FAQ page
          </Link>
          .
        </p>
      </section>
    </div>
  )
}
