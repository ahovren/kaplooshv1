// middleware.ts
import { NextResponse, type NextRequest } from "next/server"

const disableBrowse = process.env.ENABLE_BROWSE !== "1"
const disableSell = process.env.ENABLE_SELL !== "1"

// Any prefixes to block when disabled
const BLOCKS: Array<{ enabled: boolean; prefixes: string[] }> = [
  { enabled: !disableBrowse, prefixes: ["/browse", "/api/browse", "/api/listings"] },
  { enabled: !disableSell,  prefixes: ["/sell",   "/api/sell",   "/api/listing"] },
]

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  for (const blk of BLOCKS) {
    // if NOT enabled, block all its prefixes
    if (!blk.enabled && blk.prefixes.some((p) => pathname.startsWith(p))) {
      // return a plain 404 (no redirect, no leak)
      return new NextResponse("Not Found", { status: 404 })
    }
  }

  return NextResponse.next()
}

// Skip static files and Next internals
export const config = {
  matcher: ["/((?!_next|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|jpeg|gif|webp|svg)).*)"],
}
