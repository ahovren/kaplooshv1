import { NextResponse } from "next/server"
import { Resend } from "resend"

// --- Resend setup ---
const resend = new Resend(process.env.RESEND_API_KEY)

// --- Simple in-memory rate limit store ---
const hits = new Map<string, { count: number; ts: number }>()
const WINDOW = 60_000 // 60 seconds
const LIMIT = 1       // 1 request per IP per window

function isValidEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = hits.get(ip)

  if (!entry || now - entry.ts > WINDOW) {
    hits.set(ip, { count: 1, ts: now })
    return false // allowed
  }

  if (entry.count >= LIMIT) {
    return true // blocked
  }

  entry.count++
  return false
}

export async function POST(req: Request) {
  try {
    // --- rate limiting ---
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (rateLimit(ip)) {
      return NextResponse.json({ ok: false, error: "Too many requests. Try again in 60s." }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })

    const { name = "", email = "", message = "", honey = "" } = body

    // Honeypot
    if (honey) return NextResponse.json({ ok: true })

    if (!name || !email || !message) {
      return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400 })
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 })
    }

    const subject = `New contact form: ${name} (${email})`
    const text = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`

    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM!, // e.g. no-reply@mailer.kaploosh.com
      to: process.env.CONTACT_TO!,     // e.g. support@kaploosh.com
      replyTo: email,                  // ✅ correct property
      subject,
      text,
      headers: { "X-Kaploosh-Form": "contact" } as Record<string, string>,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ ok: false, error: "Email send failed" }, { status: 502 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Contact route error:", err)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, route: "GET /api/contact alive" })
}
