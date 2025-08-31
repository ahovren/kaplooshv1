// app/api/valuations/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"
import { getClientIp, hitRateLimit, setRateLimitHeaders } from "@/lib/server/rateLimit"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type PersistBody = {
  userId?: string | null
  email?: string | null
  inputs?: Record<string, any> | null
  calc?: Record<string, any> | null
  requestedAt?: string
  tsToken?: string | null
}

function isValidEmail(e: string) {
  return !!e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

async function verifyTurnstile(token?: string | null) {
  if (!token) return false
  try {
    const secret = process.env.TURNSTILE_SECRET_KEY
    if (!secret) return false
    const form = new URLSearchParams()
    form.set("secret", secret)
    form.set("response", token)
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    })
    const json = await r.json().catch(() => null)
    return !!json?.success
  } catch {
    return false
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, collection: "valuations" })
}

export async function POST(req: Request) {
  // 🔒 rate limit: 5/min/IP
  const ip = getClientIp(req)
  const rl = hitRateLimit(`${ip}:/api/valuations(POST)`, { limit: 5, windowMs: 60_000 })
  if (rl.limited) {
    const res = NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }

  try {
    const body = (await req.json()) as PersistBody | null
    if (!body || typeof body !== "object") {
      const res = NextResponse.json({ ok: false, error: "Body must be an object" }, { status: 400 })
      setRateLimitHeaders(res.headers, rl)
      return res
    }

    if (body.email) {
      if (!isValidEmail(body.email)) {
        const r = NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 })
        setRateLimitHeaders(r.headers, rl); return r
      }
      const ok = await verifyTurnstile(body.tsToken)
      if (!ok) {
        const r = NextResponse.json({ ok: false, error: "Turnstile failed" }, { status: 403 })
        setRateLimitHeaders(r.headers, rl); return r
      }
    }

    const fwd = req.headers.get("x-forwarded-for") || ""
    const hdrIp = (fwd ? fwd.split(",")[0].trim() : undefined) || req.headers.get("x-real-ip") || undefined
    const userAgent = req.headers.get("user-agent") || undefined

    const inputs = body.inputs && typeof body.inputs === "object" ? body.inputs : {}
    const result = body.calc && typeof body.calc === "object" ? body.calc : {}

    const doc = {
      userId: body.userId ?? null,
      email: body.email ?? null,
      inputs,
      result,
      requestedAt: body.requestedAt ? new Date(body.requestedAt) : new Date(),
      completedAt: new Date(),
      client: { ip: hdrIp ?? null, userAgent: userAgent ?? null },
      meta: { source: "web", version: 1 },
      status: "completed" as const,
    }

    const ref = await db.collection("valuations").add(doc)
    const res = NextResponse.json({ ok: true, id: ref.id })
    setRateLimitHeaders(res.headers, rl)
    return res
  } catch (err: any) {
    console.error("valuations write error:", err)
    const res = NextResponse.json({ ok: false, error: err?.message ?? "Unknown error" }, { status: 500 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }
}
