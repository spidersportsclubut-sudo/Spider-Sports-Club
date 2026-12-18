'use client'

import { useMemo, useState } from 'react'

const CITIES = [
  'Herriman',
  'Riverton',
  'Daybreak',
  'West Jordan',
  'Bluffdale',
  'Draper',
  'Sandy',
  'Midvale',
  'South Jordan',
] as const

const TIERS = [
  {
    id: 'gold',
    name: 'Gold',
    share: 1,
    slots: '1 slot per city',
    blurb:
      'Your logo alone on the front of all 3 full-kit sets for your city team. Sole kit sponsor in that city.',
  },
  {
    id: 'silver',
    name: 'Silver',
    share: 2,
    slots: '2 slots per city',
    blurb:
      'Two sponsors share the front of all 3 full-kit sets and split the kit cost.',
  },
  {
    id: 'bronze',
    name: 'Bronze',
    share: 3,
    slots: '3 slots per city',
    blurb:
      'Three sponsors share the front of all 3 full-kit sets and split the kit cost three ways.',
  },
] as const

type TierId = (typeof TIERS)[number]['id']

const VENDORS = [
  {
    id: 'kano',
    name: 'Kano Sports — Sandy',
    local: true,
    top: '$29.99 list',
    shorts: 'Quote pending',
    socks: 'Quote pending',
    setCost: null as number | null,
    setLabel: 'Full-set quote pending',
    note: 'Local custom soccer shop; sponsor printing offered.',
  },
  {
    id: 'soccer-post',
    name: 'Soccer Post — West Jordan',
    local: true,
    top: 'Quote pending',
    shorts: 'Quote pending',
    socks: 'Quote pending',
    setCost: null,
    setLabel: 'Full-set quote pending',
    note: 'Local club uniform portal with embellishment and fulfillment.',
  },
  {
    id: 'sportamerica',
    name: 'Sportamerica — South Jordan',
    local: true,
    top: 'Quote pending',
    shorts: 'Quote pending',
    socks: 'Quote pending',
    setCost: null,
    setLabel: 'Full-set quote pending',
    note: 'Local sporting goods partner option.',
  },
  {
    id: 'momuto',
    name: 'MOMUTO (online)',
    local: false,
    top: '$25.90',
    shorts: '$5.00 add-on',
    socks: '$4.90',
    setCost: 35.8,
    setLabel: '$35.80 / set (estimate)',
    note: 'Team-quantity estimate; names and numbers included.',
  },
  {
    id: 'cjp',
    name: 'CJP Apparel (online)',
    local: false,
    top: '$23',
    shorts: '$17',
    socks: '$7',
    setCost: 40,
    setLabel: '$40 / set (estimate)',
    note: 'Kit estimate at team quantity, delivery included.',
  },
] as const

type VendorId = (typeof VENDORS)[number]['id']

const WORKING_SET_ESTIMATE = 38
const KITS_PER_TEAM = 54 // 18 players x 3 sets
const CLUB_SUPPORT_MARGIN = 1.25

function money(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

function cardClass(selected: boolean) {
  return `w-full rounded-xl border p-4 text-left transition-colors ${
    selected
      ? 'border-red-500 bg-red-950/40'
      : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'
  }`
}

export default function SponsorsPage() {
  const [city, setCity] = useState<(typeof CITIES)[number]>('Herriman')
  const [tierId, setTierId] = useState<TierId>('gold')
  const [vendorId, setVendorId] = useState<VendorId>('kano')
  const [years, setYears] = useState(1)
  const [business, setBusiness] = useState('')
  const [contact, setContact] = useState('')
  const [email, setEmail] = useState('')
  const [businessType, setBusinessType] = useState('Local business')
  const [message, setMessage] = useState('')

  const tier = TIERS.find((t) => t.id === tierId) ?? TIERS[0]
  const vendor = VENDORS.find((v) => v.id === vendorId) ?? VENDORS[0]
  const setCost = vendor.setCost ?? WORKING_SET_ESTIMATE

  const estimate = useMemo(() => {
    const perYear =
      (KITS_PER_TEAM * setCost * CLUB_SUPPORT_MARGIN) / tier.share
    return { perYear, total: perYear * years }
  }, [setCost, tier.share, years])

  const mailto = useMemo(() => {
    const subject = `Sponsorship interest — ${tier.name} in ${city}`
    const body = [
      `Business: ${business || '(your business)'}`,
      `Contact: ${contact || '(your name)'}`,
      `Email: ${email || '(your email)'}`,
      `Business type: ${businessType}`,
      '',
      `City: ${city}`,
      `Level: ${tier.name} (${tier.slots})`,
      `Vendor choice: ${vendor.name}`,
      `Years: ${years} (year-1 rate locked for multi-year)`,
      `Live estimate shown: ${money(estimate.perYear)} per year / ${money(estimate.total)} total — estimate only, exact figure confirmed by email after written vendor quote.`,
      '',
      message,
    ].join('\n')
    return `mailto:info@spidersportsclub.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }, [business, contact, email, businessType, city, tier, vendor, years, estimate, message])

  const inputClass =
    'w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none'

  return (
    <div className="bg-zinc-950">
      <section className="relative overflow-hidden border-b border-zinc-800">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.18),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-widest text-red-500">
            Sponsor Spider Sports Club
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Your logo on the front of our jerseys — full kit, top to socks.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-zinc-300">
            Players, parents, and fans wearing your brand across the cities we
            serve — families who know you first and buy from you. Pick your
            city, your level, your vendor, and your years. No call needed:
            everything happens by email.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-500">
            Fairness rule: slots are per city, so one sponsor cannot take
            every city. Club-wide sole sponsorship is by club approval only.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-white">1. Choose your city</h2>
        <p className="mt-2 text-zinc-400">
          Gold 1 slot, Silver 2 slots, Bronze 3 slots in each city. A Gold
          sponsor closes the shared slots in that city, and the reverse.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              aria-pressed={city === c}
              className={cardClass(city === c)}
            >
              <span className="font-semibold text-white">{c}</span>
              <span className="mt-1 block text-xs text-zinc-400">
                Gold 1 · Silver 2 · Bronze 3 slots
              </span>
            </button>
          ))}
        </div>

        <h2 className="mt-14 text-2xl font-bold text-white">2. Choose your level</h2>
        <p className="mt-2 text-zinc-400">
          Every level covers full kit sets — top, shorts, and socks — for 18
          players across 3 sets (54 kits per team). Branding complete.
        </p>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {TIERS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTierId(t.id)}
              aria-pressed={tierId === t.id}
              className={cardClass(tierId === t.id)}
            >
              <span className="text-lg font-bold text-white">{t.name}</span>
              <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-red-400">
                {t.slots}
              </span>
              <span className="mt-2 block text-sm text-zinc-300">{t.blurb}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-14 text-2xl font-bold text-white">3. Choose your vendor</h2>
        <p className="mt-2 text-zinc-400">
          You pick who makes the kits and see the item costs before you
          choose. Local vendors first — sponsoring here also supports local
          business. Prices marked estimate or quote pending are confirmed in
          writing by email before anything is final.
        </p>
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {VENDORS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVendorId(v.id)}
              aria-pressed={vendorId === v.id}
              className={cardClass(vendorId === v.id)}
            >
              <span className="font-semibold text-white">{v.name}</span>
              {v.local && (
                <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                  Local
                </span>
              )}
              <span className="mt-3 block text-sm text-zinc-300">
                Top: {v.top}
                <br />
                Shorts: {v.shorts}
                <br />
                Socks: {v.socks}
              </span>
              <span className="mt-2 block font-semibold text-white">
                {v.setLabel}
              </span>
              <span className="mt-1 block text-xs text-zinc-400">{v.note}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-14 text-2xl font-bold text-white">4. Choose your years</h2>
        <p className="mt-2 text-zinc-400">
          Multi-year sponsorship locks your year-1 rate.
        </p>
        <div className="mt-6 flex gap-3">
          {[1, 2, 3].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYears(y)}
              aria-pressed={years === y}
              className={`${cardClass(years === y)} max-w-40 text-center`}
            >
              <span className="text-lg font-bold text-white">
                {y} {y === 1 ? 'year' : 'years'}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-14 rounded-xl border border-red-900 bg-red-950/30 p-6">
          <h2 className="text-2xl font-bold text-white">Your estimate</h2>
          <p className="mt-3 text-zinc-200">
            <strong>{tier.name}</strong> in <strong>{city}</strong>, kits by{' '}
            <strong>{vendor.name}</strong>, {years}{' '}
            {years === 1 ? 'year' : 'years'}:
          </p>
          <p className="mt-2 text-4xl font-extrabold text-white">
            {money(estimate.perYear)}
            <span className="text-lg font-medium text-zinc-300"> / year</span>
          </p>
          <p className="mt-1 text-zinc-300">
            {money(estimate.total)} total over {years}{' '}
            {years === 1 ? 'year' : 'years'}.
          </p>
          <p className="mt-3 text-sm text-zinc-400">
            Estimate only — based on {KITS_PER_TEAM} full kit sets (18
            players × 3 sets) at{' '}
            {vendor.setCost
              ? `$${vendor.setCost.toFixed(2)} per set`
              : `a working $${WORKING_SET_ESTIMATE} per set until this vendor's written quote lands`}
            , split {tier.share === 1 ? 'solely by you' : `${tier.share} ways`},
            including club support. Your exact figure is confirmed by email
            after the written vendor quote. Nothing is charged here.
          </p>
          <p className="mt-3 text-sm text-zinc-400">
            Restaurants: club families in your city dine with you 2–3 times a
            month. Every sponsor: our families know you first and patronize
            you first.
          </p>
        </div>

        <h2 className="mt-14 text-2xl font-bold text-white">
          5. Send your interest
        </h2>
        <p className="mt-2 text-zinc-400">
          This opens your email with your selections filled in, addressed to
          the club. We reply by email with your exact estimate and next
          steps. Your city slot is held pending confirmation.
        </p>
        <form
          className="mt-6 grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            window.location.href = mailto
          }}
        >
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-zinc-300">
              Business name
            </span>
            <input
              className={inputClass}
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              required
              placeholder="Your business"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-zinc-300">
              Your name
            </span>
            <input
              className={inputClass}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
              placeholder="Contact name"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-zinc-300">
              Email
            </span>
            <input
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@business.com"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-zinc-300">
              Business type
            </span>
            <select
              className={inputClass}
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
            >
              {[
                'Local business',
                'Restaurant / food',
                'Sports / retail',
                'Health / dental',
                'Real estate',
                'Bank / credit union',
                'Auto',
                'Other',
              ].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-sm font-medium text-zinc-300">
              Anything else? (optional)
            </span>
            <textarea
              className={inputClass}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Questions, other cities, sole club-wide interest…"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-md bg-red-600 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-red-700 sm:w-auto"
            >
              Email my sponsorship interest
            </button>
            <p className="mt-3 text-sm text-zinc-500">
              Prefer to write directly?{' '}
              <a
                className="text-red-400 underline"
                href="mailto:info@spidersportsclub.com"
              >
                info@spidersportsclub.com
              </a>
            </p>
          </div>
        </form>
      </section>
    </div>
  )
}
