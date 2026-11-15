import Link from 'next/link'
import { CITIES, CLUB, WHATSAPP_URL } from '@/lib/data'

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-extrabold text-white">
              SSC
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              {CLUB.name}
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
            A youth soccer club in {CLUB.homeCity} building players of
            character — {CLUB.tagline}
          </p>
          <p className="mt-4 text-sm text-zinc-400">
            Contact:{' '}
            <a
              href="mailto:info@spidersportsclub.com"
              className="text-zinc-200 underline-offset-4 hover:underline"
            >
              info@spidersportsclub.com
            </a>
            {' · '}
            <a
              href="tel:+13858421794"
              className="text-zinc-200 underline-offset-4 hover:underline"
            >
              (385) 842-1794
            </a>
          </p>
          <div className="mt-4 flex items-center gap-4 text-sm">
            <a
              href="https://instagram.com/spidersportsclubut"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 transition-colors hover:text-white"
            >
              Instagram
            </a>
            <a
              href="https://facebook.com/spidersportsclub"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 transition-colors hover:text-white"
            >
              Facebook
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 transition-colors hover:text-white"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { href: '/', label: 'Home' },
              { href: '/programs', label: 'Programs' },
              { href: '/about', label: 'About' },
              { href: '/leadership', label: 'Leadership' },
              { href: '/faq', label: 'FAQ' },
              { href: '/safety', label: 'Safety' },
              { href: '/register', label: 'Register' },
              { href: '/login', label: 'Team Login' },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Cities">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
            Where We Play
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {CITIES.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/cities/${city.slug}`}
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  {city.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} {CLUB.name}. All rights reserved.</span>
          <span>Character first. The beautiful game stays pure.</span>
        </div>
      </div>
    </footer>
  )
}
