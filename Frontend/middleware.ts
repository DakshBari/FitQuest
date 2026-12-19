import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Cookie-based redirect gating removed to prevent redirect loops and preserve
// prefetch caching inside cross-site iframes. Auth guards run client-side.
export function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}