import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Refreshes the Supabase auth session on every request so Server
 * Components always see the current user. If Supabase is not
 * configured yet, it simply passes the request through.
 */
export default async function proxy(request: NextRequest) {
  // drills.spidersportsclub.com serves the Drill Pack landing page (/drills).
  // Only the subdomain root is rewritten; asset paths (sample PDF, cover
  // image) and all other hosts pass through untouched.
  // NOTE: use the Host header, not nextUrl.hostname — the header is the
  // ground truth for virtual hosting (verified by local test).
  const host = request.headers.get('host') ?? ''
  const hostname = host.split(':')[0]
  const isDrillsHost =
    hostname === 'drills.spidersportsclub.com' ||
    hostname.endsWith('.drills.spidersportsclub.com') ||
    hostname === 'drills.localhost'
  if (isDrillsHost && request.nextUrl.pathname === '/') {
    return NextResponse.rewrite(new URL('/drills', request.url))
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  await supabase.auth.getUser()

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
