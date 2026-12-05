import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The Youth Soccer Drill Pack | Spider Sports Club",
  description:
    "48 drills + 12 complete 90-minute sessions for U12–U16 youth soccer coaches. Setup, step-by-step, coaching cues, and how to adjust for your group — written from real sessions with real kids. $14, instant PDF download.",
  alternates: {
    canonical: "https://drills.spidersportsclub.com/",
  },
  openGraph: {
    title: "The Youth Soccer Drill Pack | Spider Sports Club",
    description:
      "48 drills + 12 complete 90-minute sessions for U12–U16. Try 5 drills free, then get the full pack for $14.",
    url: "https://drills.spidersportsclub.com/",
    siteName: "Spider Sports Club",
    type: "website",
    images: [
      {
        url: "https://drills.spidersportsclub.com/drill-pack-cover.png",
        width: 2048,
        height: 1152,
        alt: "The Youth Soccer Drill Pack cover",
      },
    ],
  },
};

const GUMROAD_URL = "https://isaacacolatse.gumroad.com/l/wyenxv";

const CATEGORIES = [
  { name: "Ball Mastery & Dribbling", drills: 8 },
  { name: "Passing & Receiving", drills: 8 },
  { name: "Finishing & Shooting", drills: 8 },
  { name: "Defending", drills: 8 },
  { name: "Small-Sided Games & Rondos", drills: 8 },
  { name: "Transition, Movement & Conditioning", drills: 8 },
];

const SAMPLE_DRILLS = [
  { name: "Figure-8 Gates", meta: "U12–U14 · 20x30 yd · 12 min" },
  { name: "Pass & Move Diamonds", meta: "U12–U16 · 20x20 yd · 12 min" },
  { name: "Near Post / Far Post", meta: "U12–U16 · Penalty area · 12 min" },
  { name: "2v2 Deny the Turn", meta: "U12–U16 · 20x15 yd · 12 min" },
  { name: "5v2 Rondo", meta: "U12–U16 · 12x12 yd · 12 min" },
];

export default function DrillsPage() {
  return (
    <div className="bg-zinc-950">
      {/* Hero */}
      <section className="border-b border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
                Coach SpiderVybz · Spider Sports Club
              </p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                The Youth Soccer Drill Pack
              </h1>
              <p className="mt-6 text-xl text-zinc-300">
                48 drills + 12 complete 90-minute sessions for U12–U16.
              </p>
              <p className="mt-4 text-lg text-zinc-400">
                Every drill written the same way: setup, step-by-step,
                coaching cues, and how to adjust for your group — from real
                sessions with real kids.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a
                  href={GUMROAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md bg-red-600 px-8 py-3.5 text-center text-base font-semibold text-white transition-colors hover:bg-red-700"
                >
                  Get the full pack — $14
                </a>
                <a
                  href="/drill-pack-sample.pdf"
                  download
                  className="rounded-md border border-zinc-600 px-8 py-3.5 text-center text-base font-semibold text-white transition-colors hover:border-zinc-400"
                >
                  Try 5 drills free
                </a>
              </div>
              <p className="mt-4 text-sm text-zinc-500">
                32-page PDF · Instant download · Free updates forever
              </p>
            </div>
            <div className="overflow-hidden rounded-lg border border-zinc-800">
              <Image
                src="/drill-pack-cover.png"
                alt="The Youth Soccer Drill Pack cover"
                width={2048}
                height={1152}
                priority
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
          What&apos;s inside
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          48 drills across 6 categories
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-zinc-400">
          Plus 12 complete 90-minute session plans — warm-up through
          cooldown — so you can run the whole season on it.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.name}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-6"
            >
              <p className="text-3xl font-extrabold text-white">
                {cat.drills}
              </p>
              <p className="mt-1 text-sm font-medium uppercase tracking-wide text-zinc-400">
                drills
              </p>
              <p className="mt-3 text-lg font-semibold text-white">
                {cat.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Free sample */}
      <section className="border-t border-zinc-800 bg-zinc-900/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            Free sample
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Try 5 drills at your next session
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-zinc-400">
            Straight from the full pack — the same format, the same coaching
            points. If they make your next session easier to run, the full
            pack has 43 more.
          </p>
          <ul className="mt-8 divide-y divide-zinc-800 rounded-lg border border-zinc-800 bg-zinc-900">
            {SAMPLE_DRILLS.map((drill) => (
              <li
                key={drill.name}
                className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-lg font-semibold text-white">
                  {drill.name}
                </span>
                <span className="text-sm text-zinc-400">{drill.meta}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <a
              href="/drill-pack-sample.pdf"
              download
              className="inline-block rounded-md bg-white px-8 py-3.5 text-base font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Download the free sample PDF
            </a>
          </div>
        </div>
      </section>

      {/* Buy */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Run the whole season on it.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-400">
          The Youth Soccer Drill Pack — 48 drills + 12 complete 90-minute
          sessions for U12–U16. Just $14.
        </p>
        <div className="mt-8">
          <a
            href={GUMROAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-md bg-red-600 px-10 py-4 text-lg font-semibold text-white transition-colors hover:bg-red-700"
          >
            Get the full pack — $14
          </a>
        </div>
        <p className="mt-6 text-sm text-zinc-500">
          Secure checkout via Gumroad · Instant PDF download · Free updates
          forever
        </p>
        <p className="mt-10 text-sm text-zinc-500">
          From{" "}
          <Link
            href="https://www.spidersportsclub.com"
            className="font-semibold text-zinc-300 underline hover:text-white"
          >
            Spider Sports Club
          </Link>
          , Salt Lake City, Utah
        </p>
      </section>
    </div>
  );
}
