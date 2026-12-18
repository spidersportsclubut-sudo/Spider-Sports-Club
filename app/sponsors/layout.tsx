import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sponsors | Spider Sports Club',
  description:
    'Put your logo on the front of Spider Sports Club full kits — top, shorts, and socks. Choose your city, level, vendor, and years. Gold, Silver, and Bronze sponsorships across nine Salt Lake County cities.',
}

export default function SponsorsLayout({ children }: { children: React.ReactNode }) {
  return children
}
