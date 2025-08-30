// middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname.startsWith("/api") || pathname.startsWith("/_next") || pathname.startsWith("/static")) {
    return NextResponse.next()
  }
  // ...your auth/page logic...
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next|static).*)"],
}
