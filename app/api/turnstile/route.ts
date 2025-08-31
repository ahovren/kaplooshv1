// app/api/turnstile/route.ts  (use route.ts instead of page.tsx for API routes)

import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { token } = (await req.json().catch(() => ({}))) as { token?: string }
    if (!token) {
      return NextResponse.json({ success: false, error: "missing_token" }, { status: 400 })
    }

    const secret = process.env.TURNSTILE_SECRET_KEY
    if (!secret) {
      return NextResponse.json({ success: false, error: "server_misconfigured" }, { status: 500 })
    }

    const form = new URLSearchParams()
    form.set("secret", secret)
    form.set("response", token)

    // optionally pass remote IP if available
    const cfConnectingIp = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")
    if (cfConnectingIp) form.set("remoteip", cfConnectingIp)

    const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
    })

    if (!resp.ok) {
      return NextResponse.json({ success: false, error: "turnstile_unreachable" }, { status: 502 })
    }

    const data = (await resp.json()) as { success?: boolean; "error-codes"?: string[] }

    if (!data.success) {
      // don’t leak full data; just generic
      return NextResponse.json({ success: false, error: "invalid_token" }, { status: 403 })
    }

    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Turnstile verification error:", err)
    }
    return NextResponse.json({ success: false, error: "server_error" }, { status: 500 })
  }
}

// Optional: method guard
export async function GET() {
  return NextResponse.json({ success: false, error: "method_not_allowed" }, { status: 405 })
}
