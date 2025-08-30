// app/valuations/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calculator, TrendingUp, DollarSign, Users, Code } from "lucide-react"
import { createValuationSchema, type CreateValuation } from "@/lib/schemas"
import { formatCurrency } from "@/lib/utils"

const TECH_OPTIONS = ["React","Vue.js","Angular","Next.js","Node.js","Python","Django","Flask","Ruby on Rails","PHP","Laravel","WordPress","Shopify","WooCommerce","PostgreSQL","MySQL","MongoDB","Redis","AWS","Google Cloud","Vercel"]

const NICHE_OPTIONS = ["SaaS","E-commerce","Content/Media","Marketplace","Mobile App","Newsletter","Affiliate","Dropshipping","Education","Healthcare","Fintech"]

const CHANNEL_OPTIONS = [
  { key: "organic", label: "Organic Search" },
  { key: "paid", label: "Paid Advertising" },
  { key: "social", label: "Social Media" },
  { key: "email", label: "Email Marketing" },
  { key: "referral", label: "Referrals" },
  { key: "direct", label: "Direct Traffic" },
  { key: "affiliate", label: "Affiliate" },
  { key: "other", label: "Other" },
]

// extend your form type with the extra fields your API expects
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
}

const DRAFT_KEY = "valuation:draft:v1"

export default function ValuationsPage() {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [valuation, setValuation] = useState<{
    low: number; mid: number; high: number; multiple: number; basis: "profit"|"revenue"; confidence: number
  } | null>(null)
  const [selectedTech, setSelectedTech] = useState<string[]>([])
  const [channelMix, setChannelMix] = useState<Record<string, number>>({})
  const [email, setEmail] = useState("")
  const [emailSending, setEmailSending] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null)
  const [lastInputs, setLastInputs] = useState<FormValues | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(createValuationSchema as any),
    defaultValues: {
      revenue: 0, profit: 0, growth: 0, churn: 0, channelMix: {}, age: 0, niche: "", tech: [],
      recurringPct: 0, sessionsMonthly: 0, ownerHours: 0, customers: 0,
      supplierConcentrationPct: 0, customerConcentrationPct: 0,
      nicheDurability: 3, brandStrength: 3, platformRisk: "medium",
    },
  })

  // restore any draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const data = JSON.parse(raw)
        Object.entries(data.form || {}).forEach(([k, v]) => {
          // @ts-ignore
          form.setValue(k, v)
        })
        if (Array.isArray(data.selectedTech)) setSelectedTech(data.selectedTech)
        if (data.channelMix && typeof data.channelMix === "object") {
          setChannelMix(data.channelMix)
          form.setValue("channelMix", data.channelMix as any)
        }
      }
    } catch {}
  }, [form])

  const totalSteps = 4
  const progress = (step / totalSteps) * 100
  const organicPct = channelMix.organic || 0
  const channelConcentrationPct = useMemo(() => {
    const vals = Object.values(channelMix)
    return vals.length ? Math.max(...vals) : 0
  }, [channelMix])

  const handleTechToggle = (tech: string) => {
    const updated = selectedTech.includes(tech) ? selectedTech.filter((t) => t !== tech) : [...selectedTech, tech]
    setSelectedTech(updated)
    form.setValue("tech", updated as any)
  }

  const handleChannelChange = (channel: string, value: number) => {
    const updated = { ...channelMix, [channel]: value }
    setChannelMix(updated)
    form.setValue("channelMix", updated as any)
  }

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true)
    setEmailError(null)
    setEmailSuccess(null)

    try {
      const payload = {
        revenueTTM: Number(data.revenue || 0),
        profitTTM: Number(data.profit || 0) || undefined,
        growthPct: Number(data.growth || 0),
        recurringPct: Number(data.recurringPct || 0),
        ageYears: Number(data.age || 0),
        ownerHours: Number(data.ownerHours || 0),
        sessionsMonthly: Number(data.sessionsMonthly || 0),
        organicPct: Number(organicPct || 0),
        churnPct: Number(data.churn || 0),
        customers: Number(data.customers || 0) || undefined,
        supplierConcentrationPct: Number(data.supplierConcentrationPct || 0) || undefined,
        channelConcentrationPct: Number(channelConcentrationPct || 0) || undefined,
        customerConcentrationPct: Number(data.customerConcentrationPct || 0) || undefined,
        platformRisk: data.platformRisk || "medium",
        nicheDurability: Number(data.nicheDurability || 3) as 1|2|3|4|5,
        brandStrength: Number(data.brandStrength || 3) as 1|2|3|4|5,
      }

      const res = await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || !json?.ok) throw new Error(json?.error || "Failed to calculate")

      const r = json.result as {
        valuation: { low:number; mid:number; high:number }
        multiple:number; basis:"profit"|"revenue"; confidence:number
      }
      setValuation({
        low: r.valuation.low,
        mid: r.valuation.mid,
        high: r.valuation.high,
        multiple: r.multiple,
        basis: r.basis,
        confidence: r.confidence,
      })
      setLastInputs(data)
      setStep(5)
      try { localStorage.removeItem(DRAFT_KEY) } catch {}
    } catch (error) {
      console.error("Valuation error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => setStep((s) => Math.min(s + 1, totalSteps))
  const prevStep = () => setStep((s) => Math.max(s - 1, 1))

  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

  const sendEmail = async () => {
    setEmailError(null)
    setEmailSuccess(null)
    if (!email || !isValidEmail(email)) {
      setEmailError("Please enter a valid email address.")
      return
    }
    if (!valuation) {
      setEmailError("No valuation to send yet.")
      return
    }
    setEmailSending(true)
    try {
      const payload = {
        email,
        valuation,
        inputs: lastInputs ?? form.getValues(),
      }
      const res = await fetch("/api/valuation/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok || !json?.ok) throw new Error(json?.error || "Failed to send email")
      setEmailSuccess("Sent! Check your inbox for your valuation.")
    } catch (e: any) {
      console.error(e)
      setEmailError("We couldn't send the email right now. Please try again.")
    } finally {
      setEmailSending(false)
    }
  }

  // Results view
  if (step === 5 && valuation) {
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

            {/* Email results section */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Email these results</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Enter your email and we’ll send a summary of your valuation.
              </p>
              <div className="flex gap-2 max-w-md">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button onClick={sendEmail} disabled={emailSending}>
                  {emailSending ? "Sending..." : "Send"}
                </Button>
              </div>
              {emailError && (
                <Alert variant="destructive" className="mt-3">
                  <AlertDescription>{emailError}</AlertDescription>
                </Alert>
              )}
              {emailSuccess && (
                <Alert className="mt-3">
                  <AlertDescription>{emailSuccess}</AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Wizard
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Business Valuation Tool</h1>
        <p className="text-muted-foreground">Get an accurate estimate of your business value in minutes</p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Step {step} of {totalSteps}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && (<><DollarSign className="h-5 w-5" /> Financial Metrics</>)}
              {step === 2 && (<><TrendingUp className="h-5 w-5" /> Growth & Performance</>)}
              {step === 3 && (<><Users className="h-5 w-5" /> Traffic & Channels</>)}
              {step === 4 && (<><Code className="h-5 w-5" /> Business Details</>)}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Tell us about your business revenue and profitability"}
              {step === 2 && "Share growth, recurring share, and retention metrics"}
              {step === 3 && "How customers find you + your traffic scale"}
              {step === 4 && "Final risk & business details"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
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
                  Total: {Object.values(channelMix).reduce((sum, val) => sum + val, 0)}% ·{" "}
                  Organic: <strong>{organicPct}%</strong> ·{" "}
                  Top Channel Concentration: <strong>{channelConcentrationPct}%</strong>
                </div>
              </>
            )}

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
                          onClick={() => {
                            const updated = selectedTech.includes(tech)
                              ? selectedTech.filter((t) => t !== tech)
                              : [...selectedTech, tech]
                            setSelectedTech(updated)
                            form.setValue("tech", updated as any)
                          }}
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
              </>
            )}
          </CardContent>

          <div className="flex justify-between p-6 pt-0">
            <Button type="button" variant="outline" onClick={prevStep} disabled={step === 1}>
              Previous
            </Button>

            {step < totalSteps ? (
              <Button type="button" onClick={nextStep}>Next Step</Button>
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
