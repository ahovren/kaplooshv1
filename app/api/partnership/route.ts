import { NextResponse } from "next/server"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

// optional in-memory limiter like your contact route
const hits = new Map<string, { c: number; t: number }>()
const WINDOW = 60_000, LIMIT = 1
function limited(ip: string) {
  const now = Date.now(), e = hits.get(ip)
  if (!e || now - e.t > WINDOW) { hits.set(ip, { c: 1, t: now }); return false }
  if (e.c >= LIMIT) return true; e.c++; return false
}

const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many requests. Try again in 60s." }, { status: 429 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })

    const { firstName="", lastName="", email="", company="", website="", partnershipType="", companySize="",
            proposal="", timeline="", honey="" } = body as Record<string, string>

    if (honey) return NextResponse.json({ ok: true }) // bot trap
    if (!firstName || !lastName || !email || !company || !partnershipType || !proposal)
      return NextResponse.json({ ok: false, error: "Missing required fields" }, { status: 400 })
    if (!isEmail(email)) return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 })

    const subject = `Partnership: ${firstName} ${lastName} · ${company} (${partnershipType})`
    const html = `
      <h2>New Partnership Application</h2>
      <p><b>Name:</b> ${firstName} ${lastName}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Company:</b> ${company}</p>
      <p><b>Website:</b> ${website || "-"}</p>
      <p><b>Type:</b> ${partnershipType}</p>
      <p><b>Size:</b> ${companySize || "-"}</p>
      <p><b>Timeline:</b><br>${(timeline || "-").replace(/\n/g, "<br/>")}</p>
      <hr/>
      <p><b>Proposal:</b><br>${proposal.replace(/\n/g, "<br/>")}</p>
    `.trim()

    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM!,             // same verified sender as contact form
      to: process.env.PARTNERSHIPS_TO || process.env.CONTACT_TO!, // piggy-back inbox
      replyTo: email,                              // so you can reply straight to applicant
      subject,
      html,
      headers: { "X-Kaploosh-Form": "partnership" } as Record<string, string>,
    })
    if (error) return NextResponse.json({ ok: false, error: "Email send failed" }, { status: 502 })

    // optional auto-ack
    if (process.env.SEND_PARTNER_ACK === "true") {
      await resend.emails.send({
        from: process.env.CONTACT_FROM!,
        to: email,
        subject: "We received your partnership application — Kaploosh",
        text: `Thanks ${firstName}! Our team will review your proposal and follow up.`,
      })
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error("partnership route error", e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, route: "GET /api/partnership alive" })
}
