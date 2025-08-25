"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Calculator, TrendingUp, DollarSign, Users, Code } from "lucide-react"
import { createValuationSchema, type CreateValuation } from "@/lib/schemas"
import { formatCurrency } from "@/lib/utils"

const TECH_OPTIONS = [
  "React",
  "Vue.js",
  "Angular",
  "Next.js",
  "Node.js",
  "Python",
  "Django",
  "Flask",
  "Ruby on Rails",
  "PHP",
  "Laravel",
  "WordPress",
  "Shopify",
  "WooCommerce",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "AWS",
  "Google Cloud",
  "Vercel",
]

const NICHE_OPTIONS = [
  "SaaS",
  "E-commerce",
  "Content/Media",
  "Marketplace",
  "Mobile App",
  "Newsletter",
  "Affiliate",
  "Dropshipping",
  "Education",
  "Healthcare",
  "Fintech",
]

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

export default function ValuationsPage() {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [valuation, setValuation] = useState<any>(null)
  const [selectedTech, setSelectedTech] = useState<string[]>([])
  const [channelMix, setChannelMix] = useState<Record<string, number>>({})

  const form = useForm<CreateValuation>({
    resolver: zodResolver(createValuationSchema),
    defaultValues: {
      revenue: 0,
      profit: 0,
      growth: 0,
      churn: 0,
      channelMix: {},
      age: 0,
      niche: "",
      tech: [],
    },
  })

  const totalSteps = 4
  const progress = (step / totalSteps) * 100

  const handleTechToggle = (tech: string) => {
    const updated = selectedTech.includes(tech) ? selectedTech.filter((t) => t !== tech) : [...selectedTech, tech]
    setSelectedTech(updated)
    form.setValue("tech", updated)
  }

  const handleChannelChange = (channel: string, value: number) => {
    const updated = { ...channelMix, [channel]: value }
    setChannelMix(updated)
    form.setValue("channelMix", updated)
  }

  const onSubmit = async (data: CreateValuation) => {
    setIsLoading(true)
    try {
      // Simulate API call with mock data
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock valuation calculation
      const multiple = data.profit > 0 ? data.revenue / data.profit : 3
      const growthMultiplier = 1 + data.growth / 100
      const churnPenalty = 1 - data.churn / 200
      const ageBonus = Math.min(data.age / 5, 0.2) + 1

      const baseValuation = data.revenue * multiple * growthMultiplier * churnPenalty * ageBonus
      const rangeMin = Math.round(baseValuation * 0.8)
      const rangeMax = Math.round(baseValuation * 1.2)

      const mockValuation = {
        id: "val-" + Date.now(),
        userId: "current-user",
        inputs: data,
        output: {
          rangeMin,
          rangeMax,
          commentary: `Based on your business metrics, this valuation reflects strong fundamentals with ${data.growth}% growth and ${data.churn}% churn rate. The ${data.niche} niche and ${data.age}-year operating history support this range. Consider the diverse channel mix as a positive factor for sustainability.`,
        },
        createdAt: new Date(),
      }

      setValuation(mockValuation)
      setStep(5)
    } catch (error) {
      console.error("Valuation error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  if (step === 5 && valuation) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Business Valuation</h1>
          <p className="text-muted-foreground">Based on your business metrics and market data</p>
        </div>

        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Estimated Value Range</CardTitle>
            <div className="text-4xl font-bold text-green-600 mt-4">
              {formatCurrency(valuation.output.rangeMin)} - {formatCurrency(valuation.output.rangeMax)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">Valuation Commentary</h3>
              <p className="text-muted-foreground leading-relaxed">{valuation.output.commentary}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div>
                <h3 className="font-semibold mb-3">Key Metrics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Annual Revenue:</span>
                    <span className="font-medium">{formatCurrency(valuation.inputs.revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Annual Profit:</span>
                    <span className="font-medium">{formatCurrency(valuation.inputs.profit)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Growth Rate:</span>
                    <span className="font-medium">{valuation.inputs.growth}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Churn Rate:</span>
                    <span className="font-medium">{valuation.inputs.churn}%</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Business Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Niche:</span>
                    <span className="font-medium">{valuation.inputs.niche}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Age:</span>
                    <span className="font-medium">{valuation.inputs.age} years</span>
                  </div>
                  <div>
                    <span>Tech Stack:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {valuation.inputs.tech.slice(0, 3).map((tech: string) => (
                        <Badge key={tech} variant="secondary" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                      {valuation.inputs.tech.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{valuation.inputs.tech.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => window.location.reload()}>Get Another Valuation</Button>
              <Button variant="outline" asChild>
                <a href="/sell/create">Create a Listing</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/browse">Browse Listings</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Business Valuation Tool</h1>
        <p className="text-muted-foreground">Get an accurate estimate of your business value in minutes</p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            Step {step} of {totalSteps}
          </span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && (
                <>
                  <DollarSign className="h-5 w-5" /> Financial Metrics
                </>
              )}
              {step === 2 && (
                <>
                  <TrendingUp className="h-5 w-5" /> Growth & Performance
                </>
              )}
              {step === 3 && (
                <>
                  <Users className="h-5 w-5" /> Traffic & Channels
                </>
              )}
              {step === 4 && (
                <>
                  <Code className="h-5 w-5" /> Business Details
                </>
              )}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Tell us about your business revenue and profitability"}
              {step === 2 && "Share your growth rate and customer retention metrics"}
              {step === 3 && "How do customers find and engage with your business?"}
              {step === 4 && "Final details about your business and technology"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 1 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="revenue">Annual Revenue ($)</Label>
                    <Input
                      id="revenue"
                      type="number"
                      placeholder="120000"
                      {...form.register("revenue", { valueAsNumber: true })}
                    />
                    {form.formState.errors.revenue && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.revenue.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="profit">Annual Profit ($)</Label>
                    <Input
                      id="profit"
                      type="number"
                      placeholder="72000"
                      {...form.register("profit", { valueAsNumber: true })}
                    />
                    {form.formState.errors.profit && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.profit.message}</p>
                    )}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>
                    💡 <strong>Tip:</strong> Include all revenue streams and subtract all business expenses for accurate
                    profit.
                  </p>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="growth">Growth Rate (%)</Label>
                    <Input
                      id="growth"
                      type="number"
                      placeholder="25"
                      {...form.register("growth", { valueAsNumber: true })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">Year-over-year revenue growth</p>
                    {form.formState.errors.growth && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.growth.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="churn">Churn Rate (%)</Label>
                    <Input
                      id="churn"
                      type="number"
                      placeholder="5"
                      {...form.register("churn", { valueAsNumber: true })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">Monthly customer churn rate</p>
                    {form.formState.errors.churn && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.churn.message}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <Label>Traffic Channel Mix (%)</Label>
                  <p className="text-sm text-muted-foreground mb-4">
                    How do customers find your business? Percentages should add up to 100%.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {CHANNEL_OPTIONS.map((channel) => (
                      <div key={channel.key}>
                        <Label htmlFor={channel.key} className="text-sm">
                          {channel.label}
                        </Label>
                        <Input
                          id={channel.key}
                          type="number"
                          min="0"
                          max="100"
                          placeholder="0"
                          value={channelMix[channel.key] || ""}
                          onChange={(e) => handleChannelChange(channel.key, Number.parseInt(e.target.value) || 0)}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Total: {Object.values(channelMix).reduce((sum, val) => sum + val, 0)}%
                  </div>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="age">Business Age (years)</Label>
                    <Input id="age" type="number" placeholder="2" {...form.register("age", { valueAsNumber: true })} />
                    {form.formState.errors.age && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.age.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="niche">Business Niche</Label>
                    <select
                      id="niche"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      {...form.register("niche")}
                    >
                      <option value="">Select niche</option>
                      {NICHE_OPTIONS.map((niche) => (
                        <option key={niche} value={niche}>
                          {niche}
                        </option>
                      ))}
                    </select>
                    {form.formState.errors.niche && (
                      <p className="text-sm text-red-500 mt-1">{form.formState.errors.niche.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label>Technology Stack</Label>
                  <p className="text-sm text-muted-foreground mb-3">
                    Select the main technologies used in your business
                  </p>
                  <div className="flex flex-wrap gap-2">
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
                  {selectedTech.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">Selected: {selectedTech.join(", ")}</p>
                  )}
                </div>
              </>
            )}
          </CardContent>

          <div className="flex justify-between p-6 pt-0">
            <Button type="button" variant="outline" onClick={prevStep} disabled={step === 1}>
              Previous
            </Button>

            {step < totalSteps ? (
              <Button type="button" onClick={nextStep}>
                Next Step
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Calculator className="mr-2 h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Calculator className="mr-2 h-4 w-4" />
                    Get Valuation
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  )
}
