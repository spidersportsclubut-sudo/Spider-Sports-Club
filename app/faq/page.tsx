import Link from 'next/link'
import { FORM_LINKS, WHATSAPP_URL } from '@/lib/data'

export const metadata = {
  title: 'FAQ | Spider Sports Club',
  description:
    'Frequently asked questions about Spider Sports Club: ages, cost, where and when we play, who coaches, and how to join.',
}

const FAQS = [
  {
    q: 'What ages and divisions does SSC serve?',
    a: 'Girls and Boys teams at U12, U14, and U16. Every team is capped at 18 players and led by its own dedicated coach.',
  },
  {
    q: 'What does it cost?',
    a: '$150 per month, per player. Fees are due between the 1st and the 5th of each month, with a $50 late fee after the 5th. Agreements run 6–12 months and are non-refundable; the early termination penalty equals 2 months of club fees.',
  },
  {
    q: 'Where and when do teams play?',
    a: 'Across Salt Lake County — Herriman, Riverton, Daybreak, West Jordan, Bluffdale, Draper and Sandy, Midvale, South Jordan, and Salt Lake City. For winter 2026–27 indoor, teams meet and play while the roster forms, and the indoor league is announced once the roster is set. Outdoor tryouts are in May. When the season starts, teams train twice a week with weekend matches.',
  },
  {
    q: 'Who coaches the teams?',
    a: 'One dedicated coach per team. The Club Director hires the coaches and holds them accountable. Coaches are being hired now — if you coach, see our open roles on the Leadership page.',
  },
  {
    q: 'Is there a tryout?',
    a: 'No winter tryouts — winter indoor is meet and play while we build the teams. Outdoor tryouts are in May. New players enter a 3–6 month evaluation contract, then 1–3 year contracts. Coaches score players on a 15-point scale; a player needs 15 to keep their roster spot.',
  },
  {
    q: 'How do we join?',
    a: 'Fill in the winter indoor interest form and the club will be in touch. There is no fee to register your interest.',
  },
  {
    q: 'Is the club safe for my child?',
    a: 'Every coach and staff member must pass a background check before working with players. Read our Safety page for the full picture, and contact us any time with a concern.',
  },
  {
    q: 'How do I contact the club?',
    a: 'Email info@spidersportsclub.com, call (385) 842-1794, or message us on WhatsApp. A real person answers.',
  },
]

export default function FaqPage() {
  return (
    <div className="bg-zinc-950">
      {/* Page hero */}
      <section className="border-b border-zinc-800 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.14),transparent_60%)]">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            FAQ
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Questions, answered
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-300">
            Ages, cost, where and when we play, who coaches, and how to join.
          </p>
        </div>
      </section>

      {/* Questions */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="space-y-4">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8"
            >
              <h2 className="text-lg font-bold text-white">{faq.q}</h2>
              <p className="mt-2 leading-relaxed text-zinc-300">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Still have a question?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-zinc-300">
            Message us on WhatsApp, email{' '}
            <a
              href="mailto:info@spidersportsclub.com"
              className="font-medium text-white underline underline-offset-4"
            >
              info@spidersportsclub.com
            </a>{' '}
            or call (385) 842-1794.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={FORM_LINKS.interest}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-md bg-red-600 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-red-700 sm:w-auto"
            >
              Winter indoor interest form
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-md border border-zinc-700 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-900 sm:w-auto"
            >
              Chat on WhatsApp
            </a>
          </div>
          <p className="mt-6 text-sm text-zinc-400">
            <Link
              href="/safety"
              className="font-medium text-white underline underline-offset-4"
            >
              Read our Safety page
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
