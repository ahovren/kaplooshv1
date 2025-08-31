// middleware.ts
import { NextResponse, type NextRequest } from "next/server"

const dev = process.env.NODE_ENV !== "production"

// Build a CSP string with per-route allowances
function buildCsp(opts: {
  nonce: string
  allowTurnstile: boolean
  allowRecaptcha: boolean
}) {
  const { nonce, allowTurnstile, allowRecaptcha } = opts

  const scriptSrc = [
    `'self'`,
    `'nonce-${nonce}'`,
    `'strict-dynamic'`,
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    dev ? "'unsafe-eval'" : "",
  ].filter(Boolean)

  if (allowTurnstile) scriptSrc.push("https://challenges.cloudflare.com")
  if (allowRecaptcha) {
    scriptSrc.push(
      "https://www.google.com",
      "https://www.gstatic.com",
      "https://www.google.com/recaptcha/",
      "https://www.gstatic.com/recaptcha/",
      "https://www.recaptcha.net/recaptcha/"
    )
  }

  const connectSrc = [
    "'self'",
    "https://www.google-analytics.com",
    "https://region1.google-analytics.com",
    "https://stats.g.doubleclick.net",
    // Firebase (auth + db + storage + installations + app check as needed)
    "https://identitytoolkit.googleapis.com",
    "https://securetoken.googleapis.com",
    "https://firestore.googleapis.com",
    "https://firebasestorage.googleapis.com",
    "https://firebaseinstallations.googleapis.com",
    "https://content-firebaseappcheck.googleapis.com",
    "https://www.googleapis.com",
    "https://www.gstatic.com",
  ]

  if (allowTurnstile) connectSrc.push("https://challenges.cloudflare.com")
  if (allowRecaptcha) {
    connectSrc.push(
      "https://www.google.com/recaptcha/",
      "https://www.gstatic.com/recaptcha/",
      "https://recaptcha.google.com/recaptcha/"
    )
  }

  const frameSrc = []
  if (allowTurnstile) frameSrc.push("https://challenges.cloudflare.com")
  if (allowRecaptcha) {
    frameSrc.push(
      "https://www.google.com",
      "https://www.google.com/recaptcha/",
      "https://recaptcha.google.com/recaptcha/",
      "https://www.recaptcha.net/recaptcha/"
    )
  }

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Allow images (GA pixels, etc.)
    "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://www.gstatic.com",
    // Tailwind runtime still needs this unless you fully hash styles
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data: https://fonts.gstatic.com",
    `script-src ${scriptSrc.join(" ")}`,
    `connect-src ${connectSrc.join(" ")}`,
    frameSrc.length ? `frame-src ${frameSrc.join(" ")}` : "frame-src 'none'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ")
}

export function middleware(req: NextRequest) {
  const res = NextResponse.next()

  // Per-request nonce and route flags
  const nonce = crypto.randomUUID()
  const path = req.nextUrl.pathname
  const allowTurnstile = path.startsWith("/auth/")
  const allowRecaptcha = false // flip to true only if you actually use reCAPTCHA somewhere

  // Single authoritative CSP
  res.headers.set("Content-Security-Policy", buildCsp({ nonce, allowTurnstile, allowRecaptcha }))

  // Choose your XFO policy here (don’t duplicate it in next.config)
  res.headers.set("X-Frame-Options", "DENY")

  // Other security headers (these can live here or stay in next.config—pick one place)
  res.headers.set("X-Content-Type-Options", "nosniff")
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")

  // Expose nonce for <Script nonce={...}>
  res.headers.set("x-nonce", nonce)
  return res
}

// Skip static assets and Next internals
export const config = {
  matcher: [
    "/((?!_next/|.*\\.(?:js|css|png|jpg|jpeg|gif|svg|ico|webp|woff2?)$).*)",
  ],
}
