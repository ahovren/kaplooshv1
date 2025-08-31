// app/api/valuations/[id]/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"
import { getClientIp, hitRateLimit, setRateLimitHeaders } from "@/lib/server/rateLimit"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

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

type PatchBody = { email?: string | null; tsToken?: string | null }

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  // 🔒 rate limit: 5/min/IP
  const ip = getClientIp(req)
  const rl = hitRateLimit(`${ip}:/api/valuations/${params?.id}(PATCH)`, { limit: 5, windowMs: 60_000 })
  if (rl.limited) {
    const res = NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }

  try {
    const id = params?.id
    if (!id) {
      const r = NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 })
      setRateLimitHeaders(r.headers, rl); return r
    }

    const body = (await req.json()) as PatchBody | null
    if (!body || typeof body !== "object") {
      const r = NextResponse.json({ ok: false, error: "Body must be an object" }, { status: 400 })
      setRateLimitHeaders(r.headers, rl); return r
    }

    if (!body.email || !isValidEmail(body.email)) {
      const r = NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 })
      setRateLimitHeaders(r.headers, rl); return r
    }

    const ok = await verifyTurnstile(body.tsToken)
    if (!ok) {
      const r = NextResponse.json({ ok: false, error: "Turnstile failed" }, { status: 403 })
      setRateLimitHeaders(r.headers, rl); return r
    }

    const ref = db.collection("valuations").doc(id)
    const snap = await ref.get()
    if (!snap.exists) {
      const r = NextResponse.json({ ok: false, error: "Not found" }, { status: 404 })
      setRateLimitHeaders(r.headers, rl); return r
    }

    await ref.update({ email: body.email, updatedAt: new Date() })
    const res = NextResponse.json({ ok: true })
    setRateLimitHeaders(res.headers, rl)
    return res
  } catch (err: any) {
    console.error("valuations PATCH error:", err)
    const res = NextResponse.json({ ok: false, error: err?.message ?? "Unknown error" }, { status: 500 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }
}
