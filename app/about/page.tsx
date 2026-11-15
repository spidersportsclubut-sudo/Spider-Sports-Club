import Link from 'next/link'
import { CITIES, DNA_PILLARS, FORM_LINKS } from '@/lib/data'

export const metadata = {
  title: 'About / Our Story | Spider Sports Club',
  description:
    'The story of Spider Sports Club: founded by Isaac Tsatsu Acolatse (SpiderVybz) in Salt Lake City, Utah — a community-first, character-first youth soccer club. Spider name since 2021.',
}

export default function AboutPage() {
  return (
    <div className="bg-zinc-950">
      {/* Page hero */}
      <section className="border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.14),transparent_60%)]">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            About / Our Story
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Built by a neighbor, for neighbors
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-300">
            A community-first soccer program, built the right way for families
            right here across Salt Lake County.
          </p>
        </div>
      </section>

      {/* The story, in the founder's words */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          The story, in Tsatsu&apos;s words
        </h2>
        <blockquote className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
          <p className="text-lg leading-relaxed text-zinc-100">
            &ldquo;So I started Spider Sports Club — a community-first soccer
            program built the right way for families right here across Salt
            Lake County. U12, U14, U16, girls and boys. Two sessions a week,
            one pillar a week, character first. Winter indoor teams are
            forming right now. This isn&apos;t a side project. This is the
            thing I was meant to build. They keep letting the spider go. The
            spider keeps building a web anyway.&rdquo;
          </p>
          <p className="mt-4 text-sm font-semibold text-red-500">
            — Tsatsu, founder
          </p>
        </blockquote>
        <p className="mt-8 leading-relaxed text-zinc-300">
          My name is Tsatsu. I&apos;m 44, I live in Herriman, and I&apos;m a
          soccer coach. I founded Spider Sports Club — the Spider name dates
          back to 2021 — because I believe identity, legacy, and club
          ownership should be democratized and fan-owned. Every one of those
          employers was renting my hands. None of them ever got my mind, my
          heart, or what I can actually build.
        </p>
        <p className="mt-4 leading-relaxed text-zinc-300">
          The club is built on soccer purism and character-first coaching: we
          develop players as people first and athletes second, with empathy,
          dignity, integrity, and grace. We train the whole player —
          technique, brain, body, and mind — on a four-week cycle, one pillar
          a week: Technical, Tactical, Physical, Psychological. For winter
          2026–27, our indoor teams meet and play while the roster forms.
        </p>
      </section>

      {/* DNA pillars */}
      <section className="border-y border-zinc-800 bg-zinc-900/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            What every SSC player is built on
          </h2>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Six pillars shape everything we do — on the pitch and off it.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {DNA_PILLARS.map((pillar) => (
              <div
                key={pillar}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center transition-colors hover:border-red-600"
              >
                <p className="text-lg font-bold text-white">{pillar}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          The club at a glance
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: 'Founded',
              detail:
                'Spider name since 2021. Founded by Isaac Tsatsu Acolatse — known in the game as SpiderVybz.',
            },
            {
              title: 'Divisions',
              detail:
                'Girls and Boys teams at U12, U14, and U16 — up to 18 players per team, each with a dedicated coach.',
            },
            {
              title: 'Where we play',
              detail:
                'Salt Lake County: Herriman, Riverton, Daybreak, West Jordan, Bluffdale, Draper and Sandy, Midvale, South Jordan, and Salt Lake City.',
            },
            {
              title: 'Training method',
              detail:
                'The SSC training method: one pillar a week over four weeks — Technical, Tactical, Physical, Psychological — with two sessions a week and weekend matches.',
            },
            {
              title: 'Winter 2026–27',
              detail:
                'Winter indoor teams are forming now. We meet and play, and the indoor league is announced once the roster forms.',
            },
            {
              title: 'Fan-owned identity',
              detail:
                'A club built for the community, by the community — character first, the beautiful game stays pure.',
            },
          ].map((fact) => (
            <div
              key={fact.title}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6"
            >
              <h3 className="text-lg font-bold text-white">{fact.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {fact.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Cities */}
        <h2 className="mt-16 text-3xl font-bold tracking-tight text-white">
          Communities we serve
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CITIES.map((city) => (
            <Link
              key={city.slug}
              href={`/cities/${city.slug}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-center transition-colors hover:border-red-600"
            >
              <p className="font-semibold text-white">{city.name}</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-red-500">
                View →
              </p>
            </Link>
          ))}
        </div>

        {/* Contact */}
        <div className="mt-16 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Get in touch
          </h2>
          <p className="mt-3 leading-relaxed text-zinc-300">
            Email{' '}
            <a
              href="mailto:info@spidersportsclub.com"
              className="font-medium text-white underline underline-offset-4"
            >
              info@spidersportsclub.com
            </a>{' '}
            or call (385) 842-1794. Hours listed on Google: Sunday 10am–5pm,
            Monday–Friday 10am–6pm, Saturday 9am–5pm.
          </p>
          <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row">
            <a
              href={FORM_LINKS.interest}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-md bg-red-600 px-8 py-3.5 text-center text-base font-semibold text-white transition-colors hover:bg-red-700 sm:w-auto"
            >
              Winter indoor interest form
            </a>
            <Link
              href="/leadership"
              className="w-full rounded-md border border-zinc-700 px-8 py-3.5 text-center text-base font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-800 sm:w-auto"
            >
              Join the leadership team
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
