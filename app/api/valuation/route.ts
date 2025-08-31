// app/api/valuation/route.ts
import { NextResponse } from "next/server"
import { getClientIp, hitRateLimit, setRateLimitHeaders } from "@/lib/server/rateLimit"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type ValuationInput = {
  revenueTTM: number
  profitTTM?: number
  profitMargin?: number
  ebitdaTTM?: number
  growthPct: number
  recurringPct: number
  ageYears: number
  ownerHours: number
  sessionsMonthly: number
  organicPct: number
  churnPct?: number
  customers?: number
  supplierConcentrationPct?: number
  channelConcentrationPct?: number
  customerConcentrationPct?: number
  platformRisk: "none" | "low" | "medium" | "high"
  nicheDurability: 1 | 2 | 3 | 4 | 5
  brandStrength: 1 | 2 | 3 | 4 | 5
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const pct = (n: number) => clamp(n, 0, 100)

export async function GET() {
  return NextResponse.json({ ok: true })
}

export async function POST(req: Request) {
  // 🔒 rate limit: 10/min/IP
  const ip = getClientIp(req)
  const rl = hitRateLimit(`${ip}:/api/valuation`, { limit: 10, windowMs: 60_000 })

  if (rl.limited) {
    const res = NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }

  try {
    const b = (await req.json()) as Partial<ValuationInput> | null
    if (!b) {
      const res = NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
      setRateLimitHeaders(res.headers, rl)
      return res
    }

    const revenueTTM = Number(b.revenueTTM ?? 0)
    if (!(Number.isFinite(revenueTTM)) || revenueTTM <= 0) {
      const res = NextResponse.json({ ok: false, error: "Revenue (TTM) required" }, { status: 400 })
      setRateLimitHeaders(res.headers, rl)
      return res
    }

    const growthPct = Number(b.growthPct ?? 0)
    const recurringPct = pct(Number(b.recurringPct ?? 0))
    const ageYears = Math.max(0, Number(b.ageYears ?? 0))
    const sessionsMonthly = Math.max(0, Number(b.sessionsMonthly ?? 0))
    const organicPct = pct(Number(b.organicPct ?? 0))
    const ownerHours = Math.max(0, Number(b.ownerHours ?? 0))
    const churnPct = pct(Number(b.churnPct ?? 0))

    const ebitdaTTM = Number(b.ebitdaTTM ?? 0)
    const profitTTM = ebitdaTTM > 0
      ? undefined
      : b.profitTTM != null
        ? Number(b.profitTTM)
        : b.profitMargin != null
          ? revenueTTM * (Number(b.profitMargin) / 100)
          : 0

    const isEbitda = ebitdaTTM > 0
    const isProfitable = !isEbitda && (Number(profitTTM) > 0)

    let multiple = isEbitda ? 3.0 : isProfitable ? 2.4 : 1.0
    if (isEbitda) multiple += 0.5
    else if (isProfitable) {
      const margin = clamp(Number(profitTTM) / revenueTTM, 0, 0.7)
      multiple += margin * 2.0
    } else {
      multiple = 0.4 + (Math.min(revenueTTM, 1_000_000) / 1_000_000) * 0.4
    }

    multiple += clamp(growthPct / 100, -0.3, 0.5) * 1.2
    multiple += (recurringPct / 100) * 0.8
    multiple += Math.min(ageYears, 8) * 0.08
    multiple += clamp((40 - ownerHours) / 40, -0.5, 0.5) * 0.6
    multiple += (organicPct / 100) * 0.5
    multiple += Math.min(sessionsMonthly / 100000, 1) * 0.4
    multiple -= (churnPct / 100) * 0.7

    const supplierConc = pct(Number(b.supplierConcentrationPct ?? 0))
    const channelConc = pct(Number(b.channelConcentrationPct ?? 0))
    const customerConc = pct(Number(b.customerConcentrationPct ?? 0))
    multiple -= (supplierConc / 100) * 0.6
    multiple -= (channelConc / 100) * 0.6
    multiple -= (customerConc / 100) * 0.6

    const risk = b.platformRisk
    const platformRisk: ValuationInput["platformRisk"] =
      risk === "none" || risk === "low" || risk === "medium" || risk === "high" ? risk : "medium"
    multiple += ({ none: +0.4, low: +0.2, medium: 0, high: -0.5 } as const)[platformRisk]

    const nicheDurability = Number(b.nicheDurability ?? 3)
    const brandStrength = Number(b.brandStrength ?? 3)
    multiple += (nicheDurability - 3) * 0.25
    multiple += (brandStrength - 3) * 0.25

    multiple = clamp(
      Number(multiple.toFixed(2)),
      isEbitda ? 2.0 : isProfitable ? 1.2 : 0.2,
      isEbitda ? 8.0 : isProfitable ? 6.5 : 2.0
    )

    const basis: "ebitda" | "profit" | "revenue" =
      isEbitda ? "ebitda" : isProfitable ? "profit" : "revenue"
    const base = isEbitda ? ebitdaTTM : isProfitable ? (profitTTM as number) : revenueTTM

    const mid = base * multiple
    const spread = mid * (isEbitda ? 0.18 : isProfitable ? 0.22 : 0.35)
    const low = Math.max(0, mid - spread)
    const high = mid + spread

    let signals = 0
    const keys: (keyof ValuationInput)[] = [
      "revenueTTM","profitTTM","ebitdaTTM","growthPct","recurringPct","ageYears","ownerHours","sessionsMonthly","organicPct",
      "churnPct","customers","supplierConcentrationPct","channelConcentrationPct","customerConcentrationPct",
      "platformRisk","nicheDurability","brandStrength",
    ]
    for (const k of keys) {
      const v = (b as Record<string, unknown>)[k as string]
      if (v !== undefined && v !== null && !(typeof v === "string" && v.trim() === "")) signals++
    }
    const confidence = clamp(signals / keys.length, 0.2, 1)

    const res = NextResponse.json({
      ok: true,
      result: {
        basis,
        multiple,
        valuation: { low: Math.round(low), mid: Math.round(mid), high: Math.round(high) },
        confidence: Number((confidence * 100).toFixed(0)),
      },
    })
    setRateLimitHeaders(res.headers, rl)
    return res
  } catch (e) {
    console.error(e)
    const res = NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
    setRateLimitHeaders(res.headers, rl)
    return res
  }
}
