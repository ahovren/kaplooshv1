import { NextResponse } from "next/server"

type Payload = {
  email: string
  valuation: {
    low: number
    mid: number
    high: number
    multiple: number
    basis: "profit" | "revenue"
    confidence: number
  }
  // optional, whatever you pass from the client
  inputs?: Record<string, any>
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Payload> | null
    if (!body?.email || !body?.valuation) {
      return NextResponse.json({ ok: false, error: "Missing email or valuation" }, { status: 400 })
    }

    const { email, valuation, inputs } = body

    const subject = `Your Kaploosh Valuation: ${fmt(valuation.low)}–${fmt(valuation.high)}`
    const html = renderEmail(valuation, inputs)

    const key = process.env.RESEND_API_KEY
    const from = process.env.EMAIL_FROM || "Kaploosh <no-reply@contact.kaploosh.com>"

    if (key) {
      const { Resend } = await import("resend")
      const resend = new Resend(key)
      await resend.emails.send({
        from,
        to: email,
        subject,
        html,
      })
      return NextResponse.json({ ok: true })
    }

    // fallback: dev dry-run
    console.log("[DEV email] would send to:", email)
    console.log("[DEV email] subject:", subject)
    console.log("[DEV email] html:\n", html)
    return NextResponse.json({ ok: true, dev: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Email send failed" }, { status: 500 })
  }
}

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
}

function renderEmail(
  v: { low: number; mid: number; high: number; multiple: number; basis: "profit"|"revenue"; confidence: number },
  inputs?: Record<string, any>
) {
  const rows =
    inputs
      ? Object.entries(inputs)
          .map(([k, val]) => `<tr><td style="padding:4px 8px;border:1px solid #eee;">${escapeHtml(k)}</td><td style="padding:4px 8px;border:1px solid #eee;">${escapeHtml(String(val))}</td></tr>`)
          .join("")
      : ""

  return `
  <div style="font-family:Inter,system-ui,Segoe UI,Helvetica,Arial,sans-serif;line-height:1.6;color:#111">
    <h2>Your Kaploosh Valuation</h2>
    <p>Here’s the estimated value range based on your inputs:</p>

    <table style="border-collapse:collapse;margin-top:8px">
      <tr>
        <td style="padding:6px 10px;border:1px solid #eee;font-weight:600">Low</td>
        <td style="padding:6px 10px;border:1px solid #eee;">${fmt(v.low)}</td>
      </tr>
      <tr>
        <td style="padding:6px 10px;border:1px solid #eee;font-weight:600">Midpoint</td>
        <td style="padding:6px 10px;border:1px solid #eee;">${fmt(v.mid)}</td>
      </tr>
      <tr>
        <td style="padding:6px 10px;border:1px solid #eee;font-weight:600">High</td>
        <td style="padding:6px 10px;border:1px solid #eee;">${fmt(v.high)}</td>
      </tr>
      <tr>
        <td style="padding:6px 10px;border:1px solid #eee;font-weight:600">Multiple</td>
        <td style="padding:6px 10px;border:1px solid #eee;">${v.multiple}× (${v.basis})</td>
      </tr>
      <tr>
        <td style="padding:6px 10px;border:1px solid #eee;font-weight:600">Confidence</td>
        <td style="padding:6px 10px;border:1px solid #eee;">${v.confidence}%</td>
      </tr>
    </table>

    ${
      rows
        ? `<h3 style="margin-top:24px">Your Inputs</h3>
           <table style="border-collapse:collapse;margin-top:8px">${rows}</table>`
        : ""
    }

    <p style="margin-top:24px">
      Ready to take the next step?
      <a href="${process.env.NEXT_PUBLIC_BASE_URL || ""}/sell/create">Create a listing</a> or
      <a href="${process.env.NEXT_PUBLIC_BASE_URL || ""}/browse">browse deals</a>.
    </p>

    <p style="font-size:12px;color:#666">This estimate is informational and not financial advice.</p>
  </div>`
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (m) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]!))
}
