// app/valuations/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calculator, TrendingUp, DollarSign, Users, Code, Mail } from "lucide-react"
import { createValuationSchema as externalSchema, type CreateValuation } from "@/lib/schemas"
import { formatCurrency } from "@/lib/utils"
import Turnstile from "@/components/common/Turnstile"

// ——— Options ———
const TECH_OPTIONS = ["React","Vue.js","Angular","Next.js","Node.js","Python","Django","Flask","Ruby on Rails","PHP","Laravel","WordPress","Shopify","WooCommerce","PostgreSQL","MySQL","MongoDB","Redis","AWS","Google Cloud","Vercel"] as const
const NICHE_OPTIONS = ["SaaS","E-commerce","Content/Media","Marketplace","Mobile App","Newsletter","Affiliate","Dropshipping","Education","Healthcare","Fintech"] as const
const CHANNEL_OPTIONS = [
  { key: "organic", label: "Organic Search" },
  { key: "paid", label: "Paid Advertising" },
  { key: "social", label: "Social Media" },
  { key: "email", label: "Email Marketing" },
  { key: "referral", label: "Referrals" },
  { key: "direct", label: "Direct Traffic" },
  { key: "affiliate", label: "Affiliate" },
  { key: "other", label: "Other" },
] as const

// ——— Types ———
type FormValues = CreateValuation & {
  recurringPct: number
  sessionsMonthly: number
  ownerHours: number
  customers?: number
  supplierConcentrationPct?: number
  customerConcentrationPct?: number
  nicheDurability: number
  brandStrength: number
  platformRisk: "none" | "low" | "medium" | "high"
  // EBITDA inputs
  ebitdaTTM?: number
  niTTM?: number
  interestTTM?: number
  taxesTTM?: number
  depreciationTTM?: number
  amortizationTTM?: number
  ownerCompAddback?: number
  nonRecurringAddbacks?: number
  otherAddbacks?: number
}

// ——— Fallback schema ———
const FALLBACK_SCHEMA = z.object({
  revenue: z.coerce.number().nonnegative().default(0),
  profit: z.coerce.number().nonnegative().optional(),
  growth: z.coerce.number().default(0),
  churn: z.coerce.number().min(0).max(100).default(0),
  channelMix: z.record(z.string(), z.coerce.number().min(0).max(100)).default({}),
  age: z.coerce.number().min(0).max(100).default(0),
  niche: z.string().optional().default(""),
  tech: z.array(z.string()).default([]),
})

// If the external schema exists, use it; otherwise fallback.
// We extend via form fields manually; for TS compatibility we type the resolver as any.
const BASE_SCHEMA: z.ZodTypeAny = externalSchema ?? FALLBACK_SCHEMA

const DRAFT_KEY = "valuation:draft:v1"

// ——— helpers ———
async function safeJson(res: Response) {
  const ct = res.headers.get("content-type") || ""
  if (ct.includes("application/json")) return res.json()
  const text = await res.text()
  return { ok: false, error: text?.slice(0, 300) || "Non-JSON response" }
}

type Advice = { title: string; detail: string }
function buildAdvice(opts: {
  inputs?: Partial<{
    recurringPct: number
    churn: number
    growth: number
    profit: number
    ebitdaTTM: number
    ownerHours: number
    nicheDurability: number
    brandStrength: number
    supplierConcentrationPct?: number
    customerConcentrationPct?: number
    platformRisk?: "none" | "low" | "medium" | "high"
    sessionsMonthly: number
  }>
  channelMix?: Record<string, number>
  valuation?: { multiple: number; basis: "ebitda" | "profit" | "revenue" }
}): Advice[] {
  const tips: Advice[] = []
  const i = opts.inputs ?? {}
  const mix = opts.channelMix ?? {}
  const organic = Number(mix.organic ?? 0)
  const topChannel = Math.max(0, ...Object.values(mix).map(Number))

  if ((opts.valuation?.basis ?? "revenue") !== "ebitda" && (i.ebitdaTTM ?? 0) <= 0) {
    tips.push({
      title: "Turn EBITDA positive (normalized)",
      detail:
        "Trim low-ROI spend, re-price long-tail customers, and include add-backs (owner pay, one-time costs) to show normalized EBITDA."
    })
  } else if ((i.ebitdaTTM ?? 0) > 0) {
    tips.push({
      title: "Lift operating margin 3–5 pts",
      detail:
        "Negotiate vendor contracts, remove zombie tools, and nudge pricing. Small margin gains often move the multiple."
    })
  }

  if ((i.recurringPct ?? 0) < 50) {
    tips.push({
      title: "Increase recurring revenue share",
      detail:
        "Add subscriptions/maintenance or annual prepay. Moving from 30% → 50% recurring meaningfully lifts valuation."
    })
  }

  if ((i.churn ?? 0) > 5) {
    tips.push({
      title: "Reduce churn with simple retention loops",
      detail:
        "Onboarding nudges, annual plans with discount, usage alerts, and save-flows expand LTV and raise multiples."
    })
  }

  if ((i.growth ?? 0) < 15) {
    tips.push({
      title: "Reignite growth to 15–25%+ YoY",
      detail:
        "Focus on one scalable channel at a time (SEO pages, partner referrals, or disciplined paid with CAC guardrails)."
    })
  }

  if (organic < 30) {
    tips.push({
      title: "Raise organic traffic share",
      detail:
        "Ship programmatic SEO/comparison pages and docs. Capture non-brand demand to rely less on paid/social."
    })
  }

  if (topChannel >= 60) {
    tips.push({
      title: "Reduce channel concentration",
      detail:
        "Aim for 50/30/20 across 2–3 channels. Diversification cuts a common diligence risk haircut."
    })
  }

  if ((i.customerConcentrationPct ?? 0) >= 40) {
    tips.push({
      title: "Lower customer concentration risk",
      detail:
        "Cap any single customer to ≤25–30% and backfill with long-tail accounts; document pipeline to show resilience."
    })
  }

  if ((i.supplierConcentrationPct ?? 0) >= 40) {
    tips.push({
      title: "Add a backup supplier/integration",
      detail:
        "Qualify a secondary vendor and keep switching costs low. Single-vendor fragility is often discounted."
    })
  }

  if ((i.platformRisk ?? "medium") === "medium" || (i.platformRisk ?? "medium") === "high") {
    tips.push({
      title: "Lower platform risk",
      detail:
        "Abstract dependencies (API fallbacks, multi-platform deploys) and document a migration path."
    })
  }

  if ((i.ownerHours ?? 0) > 10) {
    tips.push({
      title: "Reduce owner hours to <10/week",
      detail:
        "Create SOPs, weekly metrics, and delegate to contractors/VAs. Less owner dependency = smoother handoff."
    })
  }

  if ((i.brandStrength ?? 3) < 4) {
    tips.push({
      title: "Strengthen brand proof",
      detail:
        "Collect case studies, publish an ROI calculator, add trust badges/reviews to lift perceived moat."
    })
  }

  if ((i.nicheDurability ?? 3) < 4) {
    tips.push({
      title: "Target more durable sub-niches",
      detail:
        "Lean into regulated or tooling-heavy segments where switching costs and compliance lock-in are higher."
    })
  }

  if ((i.sessionsMonthly ?? 0) < 30000) {
    tips.push({
      title: "Grow to 30–50k monthly sessions",
      detail:
        "Ship 3–5 evergreen landing pages per month and automate internal linking; scale content before ramping paid."
    })
  }

  return tips.slice(0, 8)
}

export default function ValuationsPage() {
  // Steps: 1-4 wizard, 5 email gate, 6 results
  const FORM_STEPS = 4
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [valuation, setValuation] = useState<{
    low: number; mid: number; high: number; multiple: number; basis: "ebitda"|"profit"|"revenue"; confidence: number
  } | null>(null)
  const [selectedTech, setSelectedTech] = useState<string[]>([])
  const [channelMix, setChannelMix] = useState<Record<string, number>>({})
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState<string | null>(null)
  const [lastInputs, setLastInputs] = useState<FormValues | null>(null)
  const [persistId, setPersistId] = useState<string | null>(null)
  const [tsToken, setTsToken] = useState<string | null>(null) // Turnstile (email gate)

  const form = useForm<FormValues>({
    resolver: zodResolver(BASE_SCHEMA as any),
    defaultValues: {
      revenue: 0, profit: 0, growth: 0, churn: 0, channelMix: {}, age: 0, niche: "", tech: [],
      recurringPct: 0, sessionsMonthly: 0, ownerHours: 0, customers: 0,
      supplierConcentrationPct: 0, customerConcentrationPct: 0,
      nicheDurability: 3, brandStrength: 3, platformRisk: "medium",
      ebitdaTTM: undefined, niTTM: undefined, interestTTM: undefined, taxesTTM: undefined,
      depreciationTTM: undefined, amortizationTTM: undefined,
      ownerCompAddback: 0, nonRecurringAddbacks: 0, otherAddbacks: 0,
    },
    mode: "onSubmit",
  })

  // restore any draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const data = JSON.parse(raw)
        Object.entries(data.form || {}).forEach(([k, v]) => {
          // @ts-expect-error dynamic set
          form.setValue(k, v)
        })
        if (Array.isArray(data.selectedTech)) setSelectedTech(data.selectedTech)
        if (data.channelMix && typeof data.channelMix === "object") {
          setChannelMix(data.channelMix)
          form.setValue("channelMix", data.channelMix as any)
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // autosave (debounced)
  const watched = form.watch()
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          form: watched,
          selectedTech,
          channelMix,
        }))
      } catch {}
    }, 400)
    return () => window.clearTimeout(id)
  }, [watched, selectedTech, channelMix])

  const progress = (Math.min(step, FORM_STEPS) / FORM_STEPS) * 100

  // live UI stats for the channel section
  const totals = useMemo(() => {
    const safeVals = Object.values(channelMix).map((n) => Math.max(0, Number(n) || 0))
    const sum = safeVals.reduce((a, b) => a + b, 0)
    const top = safeVals.length ? Math.max(...safeVals) : 0
    const organic = Math.max(0, Number(channelMix.organic || 0))
    return { sum, top, organic }
  }, [channelMix])

  const nextStep = () => setStep((s) => Math.min(s + 1, FORM_STEPS))
  const prevStep = () => setStep((s) => Math.max(s - 1, 1))
  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

  const handleChannelChange = (channel: string, value: number) => {
    const updated = { ...channelMix, [channel]: Math.max(0, Number(value) || 0) }
    setChannelMix(updated)
    form.setValue("channelMix", updated as any)
  }

  // guard submit so it only runs on step 4
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (step < FORM_STEPS) {
      nextStep()
      return
    }
    form.handleSubmit(onSubmit)()
  }

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true)
    setEmailError(null)

    // ---- Channel mix: clamp & normalize for server logic
    const safeMix = Object.fromEntries(
      Object.entries(channelMix).map(([k, v]) => [k, Math.max(0, Number(v) || 0)])
    )
    const sum = Object.values(safeMix).reduce((a, b) => a + b, 0)
    const normalizedMix =
      sum > 0
        ? Object.fromEntries(Object.entries(safeMix).map(([k, v]) => [k, (Number(v) * 100) / sum]))
        : safeMix

    const organicPct = Number(normalizedMix.organic ?? 0)
    const channelConcentrationPct = Object.values(normalizedMix).length
      ? Math.max(...Object.values(normalizedMix).map(Number))
      : 0

    // ---- EBITDA guardrails
    const n = (x: unknown) => (Number.isFinite(Number(x)) ? Number(x) : 0)
    const rawEBITDA =
      n(data.ebitdaTTM) ||
      (n(data.niTTM) + n(data.interestTTM) + n(data.taxesTTM) + n(data.depreciationTTM) + n(data.amortizationTTM))
    const addbacks = n(data.ownerCompAddback) + n(data.nonRecurringAddbacks) + n(data.otherAddbacks)
    const normalizedEBITDA = Math.max(0, rawEBITDA + addbacks)

    try {
      // 1) Calculate
      const payload = {
        revenueTTM: n(data.revenue),
        profitTTM: n(data.profit) || undefined,
        ebitdaTTM: normalizedEBITDA || undefined,
        growthPct: n(data.growth),
        recurringPct: n(data.recurringPct),
        ageYears: n(data.age),
        ownerHours: n(data.ownerHours),
        sessionsMonthly: n(data.sessionsMonthly),
        organicPct,
        churnPct: n(data.churn),
        customers: n(data.customers) || undefined,
        supplierConcentrationPct: n(data.supplierConcentrationPct) || undefined,
        channelConcentrationPct: n(channelConcentrationPct) || undefined,
        customerConcentrationPct: n(data.customerConcentrationPct) || undefined,
        platformRisk: data.platformRisk || "medium",
        nicheDurability: (n(data.nicheDurability) || 3) as 1 | 2 | 3 | 4 | 5,
        brandStrength: (n(data.brandStrength) || 3) as 1 | 2 | 3 | 4 | 5,
      }

      const res = await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await safeJson(res)
      if (!res.ok || !json?.ok) throw new Error(json?.error || "Failed to calculate")

      const r = json.result as {
        valuation: { low: number; mid: number; high: number }
        multiple: number
        basis: "ebitda" | "profit" | "revenue"
        confidence: number
      }

      setValuation({
        low: r.valuation.low,
        mid: r.valuation.mid,
        high: r.valuation.high,
        multiple: r.multiple,
        basis: r.basis,
        confidence: r.confidence,
      })
      setLastInputs({ ...data, ebitdaTTM: normalizedEBITDA })

      // 2) Persist the run (best-effort), capture id
      try {
        const persistRes = await fetch("/api/valuations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inputs: { ...(data || {}), ebitdaTTM: normalizedEBITDA, channelMix: { ...(normalizedMix || {}) } },
            calc: {
              valuation: r.valuation,
              multiple: r.multiple,
              basis: r.basis,
              confidence: r.confidence,
            },
            email: null,
            userId: null,
            userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
            requestedAt: new Date().toISOString(),
          }),
        })
        const persistJson = await safeJson(persistRes)
        if (persistRes.ok && persistJson?.ok && persistJson?.id) {
          setPersistId(persistJson.id as string)
        }
      } catch (persistErr) {
        console.warn("Failed to persist valuation:", persistErr)
      }

      // 3) Move to email gate; clear draft
      setStep(5)
      try { localStorage.removeItem(DRAFT_KEY) } catch {}
    } catch (error: any) {
      console.error("Valuation error:", error)
      setEmailError(error?.message || "Something went wrong running the valuation.")
    } finally {
      setIsLoading(false)
    }
  }

  // ---- Email Gate (Step 5) ----
  const proceedAfterEmail = async () => {
    setEmailError(null)
    if (!email || !isValidEmail(email)) {
      setEmailError("Please enter a valid email address to view your valuation.")
      return
    }
    if (!tsToken) {
      setEmailError("Please complete the verification.")
      return
    }
    try {
      if (persistId) {
        await fetch(`/api/valuations/${persistId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, tsToken }),
        })
      } else {
        await fetch("/api/valuations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inputs: lastInputs ? { ...lastInputs, channelMix } : { channelMix },
            calc: valuation
              ? { valuation: { low: valuation.low, mid: valuation.mid, high: valuation.high }, multiple: valuation.multiple, basis: valuation.basis, confidence: valuation.confidence }
              : null,
            email,
            requestedAt: new Date().toISOString(),
            tsToken,
          }),
        })
      }
    } catch {}
    setStep(6)
  }

  const handleTechToggle = (tech: string) => {
    const updated = selectedTech.includes(tech) ? selectedTech.filter((t) => t !== tech) : [...selectedTech, tech]
    setSelectedTech(updated)
    form.setValue("tech", updated as any)
  }

  // ---- Results (Step 6) ----
  if (step === 6 && valuation) {
    const tips = buildAdvice({ inputs: lastInputs ?? undefined, channelMix, valuation })
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Business Valuation</h1>
          <p className="text-muted-foreground">Based on your inputs and market-style adjustments</p>
        </div>

        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Estimated Value Range</CardTitle>
            <div className="text-4xl font-bold text-green-600 mt-4">
              {formatCurrency(valuation.low)} - {formatCurrency(valuation.high)}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Midpoint: <strong>{formatCurrency(valuation.mid)}</strong> · Multiple: <strong>{valuation.multiple}×</strong> ({valuation.basis})
              {" "}· Confidence: {valuation.confidence}%
            </p>
          </CardHeader>

          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 mt-2">
              <div>
                <h3 className="font-semibold mb-3">What this means</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This is an estimate, not financial advice. Final pricing depends on due diligence, market demand,
                  and risk factors like customer/supplier concentration and platform dependencies.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Next steps</h3>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => window.location.reload()}>Get Another Valuation</Button>
                  <Button variant="outline" asChild><a href="/sell/create">Create a Listing</a></Button>
                  <Button variant="outline" asChild><a href="/browse">Browse Listings</a></Button>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Advice block */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Ways to increase your valuation</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Based on your inputs, here are the highest-leverage moves that usually lift the multiple or change the basis.
              </p>

              {tips.length ? (
                <div className="grid gap-3">
                  {tips.map((t, idx) => (
                    <div key={idx} className="rounded-lg border p-3">
                      <div className="font-medium">{t.title}</div>
                      <div className="text-sm text-muted-foreground">{t.detail}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <AlertDescription>
                    Your fundamentals already look strong. Keep compounding growth and documenting playbooks to de-risk the handoff.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ---- Email Gate (Step 5 view) ----
  if (step === 5 && valuation) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Mail className="h-5 w-5" /> See your valuation
            </CardTitle>
            <CardDescription>Enter your email to view the results.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button onClick={proceedAfterEmail}>Continue</Button>
            </div>

            {/* Turnstile anti-spam */}
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onVerify={(t) => setTsToken(t)}
              onExpire={() => setTsToken(null)}
              className="mt-3"
              theme="auto"
            />

            {emailError && (
              <Alert variant="destructive" className="mt-3">
                <AlertDescription>{emailError}</AlertDescription>
              </Alert>
            )}
            <p className="text-xs text-muted-foreground mt-3">
              We’ll also send a copy of the valuation to your inbox.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ---- Wizard (Steps 1–4) ----
  const tooLowOrHigh = totals.sum < 80 || totals.sum > 120

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Business Valuation Tool</h1>
        <p className="text-muted-foreground">Get an accurate estimate of your business value in minutes</p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Step {step} of {FORM_STEPS}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <form onSubmit={handleFormSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && (<><DollarSign className="h-5 w-5" /> Financial Metrics</>)}
              {step === 2 && (<><TrendingUp className="h-5 w-5" /> Growth & Performance</>)}
              {step === 3 && (<><Users className="h-5 w-5" /> Traffic & Channels</>)}
              {step === 4 && (<><Code className="h-5 w-5" /> Business Details + EBITDA</>)}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Tell us about your business revenue and profitability"}
              {step === 2 && "Share growth, recurring share, and retention metrics"}
              {step === 3 && "How customers find you + your traffic scale"}
              {step === 4 && "Final risk & tech details, plus optional EBITDA add-backs"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1 */}
            {step === 1 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="revenue">Annual Revenue (TTM) $</Label>
                    <Input id="revenue" type="number" placeholder="120000" {...form.register("revenue", { valueAsNumber: true })} />
                    {form.formState.errors.revenue && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.revenue.message)}</p>}
                  </div>
                  <div>
                    <Label htmlFor="profit">Annual Profit (TTM) $</Label>
                    <Input id="profit" type="number" placeholder="72000" {...form.register("profit", { valueAsNumber: true })} />
                    {form.formState.errors.profit && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.profit.message)}</p>}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="recurringPct">Recurring Revenue %</Label>
                    <Input id="recurringPct" type="number" min={0} max={100} placeholder="60" {...form.register("recurringPct", { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label htmlFor="age">Business Age (years)</Label>
                    <Input id="age" type="number" placeholder="2" {...form.register("age", { valueAsNumber: true })} />
                    {form.formState.errors.age && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.age.message)}</p>}
                  </div>
                </div>
              </>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="growth">Growth Rate % (YoY)</Label>
                    <Input id="growth" type="number" placeholder="25" {...form.register("growth", { valueAsNumber: true })} />
                    {form.formState.errors.growth && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.growth.message)}</p>}
                  </div>
                  <div>
                    <Label htmlFor="churn">Churn % (monthly)</Label>
                    <Input id="churn" type="number" placeholder="5" {...form.register("churn", { valueAsNumber: true })} />
                    {form.formState.errors.churn && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.churn.message)}</p>}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customers">Customers (approx.)</Label>
                    <Input id="customers" type="number" placeholder="500" {...form.register("customers", { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label htmlFor="ownerHours">Owner Hours / week</Label>
                    <Input id="ownerHours" type="number" placeholder="10" {...form.register("ownerHours", { valueAsNumber: true })} />
                  </div>
                </div>
              </>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sessionsMonthly">Monthly Sessions</Label>
                    <Input id="sessionsMonthly" type="number" placeholder="25000" {...form.register("sessionsMonthly", { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label>Traffic Channel Mix (%)</Label>
                    <p className="text-xs text-muted-foreground mb-2">Should add up to ~100%.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {CHANNEL_OPTIONS.map((channel) => (
                    <div key={channel.key}>
                      <Label htmlFor={channel.key} className="text-sm">{channel.label}</Label>
                      <Input
                        id={channel.key}
                        type="number"
                        min={0}
                        max={100}
                        placeholder="0"
                        value={channelMix[channel.key] ?? ""}
                        onChange={(e) => handleChannelChange(channel.key, Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  Total: <strong>{totals.sum}%</strong> ·{" "}
                  Organic: <strong>{totals.organic}%</strong> ·{" "}
                  Top Channel Concentration: <strong>{totals.top}%</strong>
                </div>
                { (totals.sum < 80 || totals.sum > 120) && (
                  <Alert className="mt-2">
                    <AlertDescription>
                      Your channel mix should roughly total 100%. We’ll normalize it before calculating, but dialing it in helps accuracy.
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}

            {/* Step 4 */}
            {step === 4 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="niche">Business Niche</Label>
                    <select
                      id="niche"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      {...form.register("niche")}
                    >
                      <option value="">Select niche</option>
                      {NICHE_OPTIONS.map((niche) => (
                        <option key={niche} value={niche}>{niche}</option>
                      ))}
                    </select>
                    {form.formState.errors.niche && <p className="text-sm text-red-500 mt-1">{String(form.formState.errors.niche.message)}</p>}
                  </div>
                  <div>
                    <Label>Technology Stack</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {TECH_OPTIONS.map((tech) => (
                        <Badge
                          key={tech}
                          variant={selectedTech.includes(tech) ? "default" : "outline"}
                          className="cursor-pointer hover:bg-primary/80"
                          onClick={() => handleTechToggle(tech)}
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="platformRisk">Platform Risk</Label>
                    <select
                      id="platformRisk"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      {...form.register("platformRisk")}
                      defaultValue="medium"
                    >
                      <option value="none">None</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="supplierConcentrationPct">Top Supplier Concentration %</Label>
                    <Input id="supplierConcentrationPct" type="number" min={0} max={100}
                      placeholder="20" {...form.register("supplierConcentrationPct", { valueAsNumber: true })} />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customerConcentrationPct">Top 3 Customers % of Revenue</Label>
                    <Input id="customerConcentrationPct" type="number" min={0} max={100}
                      placeholder="35" {...form.register("customerConcentrationPct", { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label htmlFor="nicheDurability">Niche Durability (1–5)</Label>
                    <Input id="nicheDurability" type="number" min={1} max={5}
                      {...form.register("nicheDurability", { valueAsNumber: true })} />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="brandStrength">Brand Strength (1–5)</Label>
                    <Input id="brandStrength" type="number" min={1} max={5}
                      {...form.register("brandStrength", { valueAsNumber: true })} />
                  </div>
                </div>

                <Separator className="my-2" />
                <div className="space-y-3">
                  <Label className="text-base">EBITDA (TTM)</Label>
                  <p className="text-sm text-muted-foreground">
                    If you know your EBITDA, enter it below — or expand the helper to compute it and add normalizing add-backs.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ebitdaTTM">EBITDA (TTM) $ (optional)</Label>
                      <Input id="ebitdaTTM" type="number"
                        placeholder="72000" {...form.register("ebitdaTTM", { valueAsNumber: true })} />
                    </div>
                  </div>

                  <details className="rounded-md border p-3">
                    <summary className="cursor-pointer text-sm font-medium">Help me compute EBITDA</summary>
                    <div className="grid md:grid-cols-2 gap-4 mt-3">
                      <div>
                        <Label htmlFor="niTTM">Net Income (TTM) $</Label>
                        <Input id="niTTM" type="number" {...form.register("niTTM", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="interestTTM">Interest (TTM) $</Label>
                        <Input id="interestTTM" type="number" {...form.register("interestTTM", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="taxesTTM">Taxes (TTM) $</Label>
                        <Input id="taxesTTM" type="number" {...form.register("taxesTTM", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="depreciationTTM">Depreciation (TTM) $</Label>
                        <Input id="depreciationTTM" type="number" {...form.register("depreciationTTM", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="amortizationTTM">Amortization (TTM) $</Label>
                        <Input id="amortizationTTM" type="number" {...form.register("amortizationTTM", { valueAsNumber: true })} />
                      </div>
                    </div>
                  </details>

                  <details className="rounded-md border p-3">
                    <summary className="cursor-pointer text-sm font-medium">Add-backs (normalize earnings)</summary>
                    <div className="grid md:grid-cols-3 gap-4 mt-3">
                      <div>
                        <Label htmlFor="ownerCompAddback">Owner/Officer Comp Add-back $</Label>
                        <Input id="ownerCompAddback" type="number" {...form.register("ownerCompAddback", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="nonRecurringAddbacks">One-time / Non-recurring $</Label>
                        <Input id="nonRecurringAddbacks" type="number" {...form.register("nonRecurringAddbacks", { valueAsNumber: true })} />
                      </div>
                      <div>
                        <Label htmlFor="otherAddbacks">Other Add-backs $</Label>
                        <Input id="otherAddbacks" type="number" {...form.register("otherAddbacks", { valueAsNumber: true })} />
                      </div>
                    </div>
                  </details>
                </div>
              </>
            )}
          </CardContent>

          <div className="flex justify-between p-6 pt-0">
            <Button type="button" variant="outline" onClick={prevStep} disabled={step === 1}>
              Previous
            </Button>

            {step < FORM_STEPS ? (
              <Button type="submit">Next Step</Button>
            ) : (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (<><Calculator className="mr-2 h-4 w-4 animate-spin" /> Calculating...</>) : (<><Calculator className="mr-2 h-4 w-4" /> Get Valuation</>)}
              </Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  )
}
