// app/api/valuation/route.ts
import { NextResponse } from "next/server"

export const runtime = "nodejs"          // ensure node runtime
export const dynamic = "force-dynamic"   // avoid any caching weirdness

export async function GET() {
  // health check so /api/valuation in the browser returns JSON (not a 404)
  return NextResponse.json({ ok: true })
}

// ---- your existing code below ----
type ValuationInput = {
  revenueTTM: number
  profitTTM?: number
  profitMargin?: number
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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<ValuationInput> | null
    if (!body) return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })

    const revenueTTM = Number(body.revenueTTM ?? 0)
    const growthPct = Number(body.growthPct ?? 0)
    const recurringPct = pct(Number(body.recurringPct ?? 0))
    const ageYears = Math.max(0, Number(body.ageYears ?? 0))
    const sessionsMonthly = Math.max(0, Number(body.sessionsMonthly ?? 0))
    const organicPct = pct(Number(body.organicPct ?? 0))
    const ownerHours = Math.max(0, Number(body.ownerHours ?? 0))
    const profitTTM =
      body.profitTTM != null
        ? Number(body.profitTTM)
        : body.profitMargin != null
        ? revenueTTM * (Number(body.profitMargin) / 100)
        : 0

    if (revenueTTM <= 0) {
      return NextResponse.json({ ok: false, error: "Revenue (TTM) required" }, { status: 400 })
    }

    const isProfitable = profitTTM > 0
    let multiple = isProfitable ? 2.4 : 1.0
    if (isProfitable) {
      const margin = clamp(profitTTM / revenueTTM, 0, 0.7)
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

    const churnPct = pct(Number(body.churnPct ?? 0))
    multiple -= (churnPct / 100) * 0.7

    const supplierConc = pct(Number(body.supplierConcentrationPct ?? 0))
    const channelConc = pct(Number(body.channelConcentrationPct ?? 0))
    const customerConc = pct(Number(body.customerConcentrationPct ?? 0))
    multiple -= (supplierConc / 100) * 0.6
    multiple -= (channelConc / 100) * 0.6
    multiple -= (customerConc / 100) * 0.6

    const risk = body.platformRisk
    const platformRisk: ValuationInput["platformRisk"] =
      risk === "none" || risk === "low" || risk === "medium" || risk === "high" ? risk : "medium"
    multiple += ({ none: +0.4, low: +0.2, medium: 0, high: -0.5 } as const)[platformRisk]

    const nicheDurability = Number(body.nicheDurability ?? 3)
    const brandStrength = Number(body.brandStrength ?? 3)
    multiple += (nicheDurability - 3) * 0.25
    multiple += (brandStrength - 3) * 0.25

    multiple = clamp(Number(multiple.toFixed(2)), isProfitable ? 1.2 : 0.2, isProfitable ? 6.5 : 2.0)

    const baseMetric = isProfitable ? profitTTM : revenueTTM
    const mid = baseMetric * multiple
    const spread = mid * (isProfitable ? 0.22 : 0.35)
    const low = Math.max(0, mid - spread)
    const high = mid + spread

    let signals = 0
    const keys: (keyof ValuationInput)[] = [
      "revenueTTM","profitTTM","growthPct","recurringPct","ageYears","ownerHours","sessionsMonthly","organicPct",
      "churnPct","customers","supplierConcentrationPct","channelConcentrationPct","customerConcentrationPct",
      "platformRisk","nicheDurability","brandStrength",
    ]
    for (const k of keys) {
      const val = (body as Record<string, unknown>)[k as string]
      if (val !== undefined && val !== null && !(typeof val === "string" && val.trim() === "")) signals++
    }
    const confidence = clamp(signals / keys.length, 0.2, 1)

    return NextResponse.json({
      ok: true,
      result: {
        basis: isProfitable ? "profit" : "revenue",
        multiple,
        valuation: { low: Math.round(low), mid: Math.round(mid), high: Math.round(high) },
        confidence: Number((confidence * 100).toFixed(0)),
      },
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 })
  }
}
