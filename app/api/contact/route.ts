// app/api/contact/route.ts
// Keep this route on the Node runtime so our tiny in-memory limiter works reliably.
export const runtime = "nodejs"

import { NextResponse } from "next/server"
import { Resend } from "resend"

// ——— env + mailer ———
const RESEND_KEY = process.env.RESEND_API_KEY
const CONTACT_TO = process.env.CONTACT_TO
const CONTACT_FROM = process.env.CONTACT_FROM
const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY
// Set CONTACT_REQUIRE_TURNSTILE=false if you want to skip Turnstile enforcement here.
const REQUIRE_TURNSTILE = (process.env.CONTACT_REQUIRE_TURNSTILE ?? "true").toLowerCase() === "true"

const resend = RESEND_KEY ? new Resend(RESEND_KEY) : null

// ——— tiny per-process rate limiter (best-effort) ———
type Hit = { count: number; resetAt: number }
const WINDOW_MS = 60_000 // 60s
const MAX_HITS = 1       // 1 req/min per IP
const BUCKET: Map<string, Hit> = (globalThis as any).__contact_hits__ ?? new Map()
;(globalThis as any).__contact_hits__ = BUCKET

function ipFrom(req: Request) {
  const raw =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for") ||
    req.headers.get("x-real-ip") ||
    "unknown"
  return raw.split(",")[0]!.trim()
}

function rateLimit(ip: string) {
  const now = Date.now()
  const entry = BUCKET.get(ip)
  if (!entry || now > entry.resetAt) {
    const resetAt = now + WINDOW_MS
    BUCKET.set(ip, { count: 1, resetAt })
    return { blocked: false, remaining: MAX_HITS - 1, resetAt }
  }
  if (entry.count >= MAX_HITS) {
    return { blocked: true, remaining: 0, resetAt: entry.resetAt }
  }
  entry.count += 1
  return { blocked: false, remaining: MAX_HITS - entry.count, resetAt: entry.resetAt }
}

function rateHeaders(meta: { remaining: number; resetAt: number }) {
  const secs = Math.max(1, Math.ceil((meta.resetAt - Date.now()) / 1000))
  const h: Record<string, string> = {
    "Cache-Control": "no-store",
    "RateLimit-Limit": String(MAX_HITS),
    "RateLimit-Remaining": String(meta.remaining),
    "RateLimit-Reset": String(secs),
  }
  if (meta.remaining === 0) h["Retry-After"] = String(secs)
  return h
}

// ——— utils ———
function sanitize(s: unknown) {
  if (typeof s !== "string") return ""
  // strip control chars, trim, and cap length defensively later
  return s.replace(/[\u0000-\u001F]+/g, "").trim()
}

function isValidEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

async function verifyTurnstile(ts: string | undefined, req: Request) {
  if (!REQUIRE_TURNSTILE || !TURNSTILE_SECRET) return true // not enforced
  if (!ts) return false
  try {
    const form = new URLSearchParams()
    form.set("secret", TURNSTILE_SECRET)
    form.set("response", ts)
    const ip = ipFrom(req)
    if (ip && ip !== "unknown") form.set("remoteip", ip)

    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    })
    if (!r.ok) return false
    const json = (await r.json()) as { success?: boolean }
    return !!json.success
  } catch {
    return false
  }
}

// ——— handlers ———
export async function POST(req: Request) {
  const ip = ipFrom(req)
  const rl = rateLimit(ip)
  if (rl.blocked) {
    return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429, headers: rateHeaders(rl) })
  }

  // env sanity
  if (!resend || !CONTACT_FROM || !CONTACT_TO) {
    return NextResponse.json({ ok: false, error: "Server is misconfigured" }, { status: 500, headers: rateHeaders(rl) })
  }

  const body = await req.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400, headers: rateHeaders(rl) })
  }

  // honeypot: if filled, pretend success
  if (typeof body.honey === "string" && body.honey.length > 0) {
    return NextResponse.json({ ok: true }, { headers: rateHeaders(rl) })
  }

  // extract + sanitize + cap length
  const name = sanitize(body.name).slice(0, 100)
  const email = sanitize(body.email).slice(0, 254)
  const message = sanitize(body.message).slice(0, 5000)
  const ts = typeof body.ts === "string" ? body.ts : undefined

  if (!name || !email || !message) {
    return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400, headers: rateHeaders(rl) })
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400, headers: rateHeaders(rl) })
  }

  // optional Turnstile enforcement
  const human = await verifyTurnstile(ts, req)
  if (!human) {
    return NextResponse.json({ ok: false, error: "Verification failed" }, { status: 403, headers: rateHeaders(rl) })
  }

  const subject = `New contact form: ${name} (${email})`
  const text = `Name: ${name}\nEmail: ${email}\nIP: ${ip}\n\nMessage:\n${message}`

  const { error } = await resend.emails.send({
    from: CONTACT_FROM,        // e.g. no-reply@mailer.kaploosh.com (verified domain)
    to: CONTACT_TO,            // e.g. support@kaploosh.com
    replyTo: email,
    subject,
    text,
    headers: { "X-Kaploosh-Form": "contact" } as Record<string, string>,
  })

  if (error) {
    if (process.env.NODE_ENV !== "production") console.error("Resend error:", error)
    return NextResponse.json({ ok: false, error: "Email send failed" }, { status: 502, headers: rateHeaders(rl) })
  }

  return NextResponse.json({ ok: true }, { headers: rateHeaders(rl) })
}

// Only allow POST (avoid leaving a “ping me” GET)
export async function GET() {
  return NextResponse.json({ ok: false, error: "Method Not Allowed" }, { status: 405 })
}
