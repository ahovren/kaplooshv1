"use client"

import type React from "react"
import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// ---- scalable partner model ----
type Partner = {
  name: string
  href: string
  description: string
  badge?: string
  logoSrc?: string // e.g. "/partners/digitalocean.svg" in /public
}

const PARTNERS: Partner[] = [
  {
    name: "DigitalOcean",
    href: "https://cloud.digitalocean.com/registrations/new",
    description:
      "Fast, simple cloud for startups and SMBs—Droplets, Spaces, and managed databases to power your acquisitions.",
    badge: "Official Partner",
    logoSrc: "/partners/digitalocean.svg",
  },
  // Add more partners here later 👆
]

export default function PartnershipsPage() {
  const [showApplication, setShowApplication] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)

    const form = e.currentTarget
    const data = {
      firstName: (form.elements.namedItem("firstName") as HTMLInputElement).value.trim(),
      lastName: (form.elements.namedItem("lastName") as HTMLInputElement).value.trim(),
      email: (form.elements.namedItem("email") as HTMLInputElement).value.trim(),
      company: (form.elements.namedItem("company") as HTMLInputElement).value.trim(),
      website: (form.elements.namedItem("website") as HTMLInputElement)?.value.trim(),
      partnershipType: (form.elements.namedItem("partnershipType") as HTMLSelectElement).value,
      companySize: (form.elements.namedItem("companySize") as HTMLSelectElement)?.value || "",
      proposal: (form.elements.namedItem("proposal") as HTMLTextAreaElement).value.trim(),
      timeline: (form.elements.namedItem("timeline") as HTMLTextAreaElement)?.value.trim() || "",
      honey: (form.elements.namedItem("honey") as HTMLInputElement).value, // honeypot
    }

    try {
      const res = await fetch("/api/partnership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json?.ok) throw new Error(json?.error || "Failed to send")

      toast({
        title: "Application submitted!",
        description: "We'll review your partnership application and get back to you soon.",
      })
      form.reset()
      setShowApplication(false)
    } catch (err: any) {
      toast({
        title: "Couldn’t submit your application",
        description: err?.message || "Please try again in a minute.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (showApplication) {
    // ---- Application view ----
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-4">Partnership Application</h1>
              <p className="text-muted-foreground">Tell us about your organization and how we can work together.</p>
            </div>

            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium" htmlFor="firstName">First Name *</label>
                      <Input id="firstName" name="firstName" required />
                    </div>
                    <div>
                      <label className="text-sm font-medium" htmlFor="lastName">Last Name *</label>
                      <Input id="lastName" name="lastName" required />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="email">Email *</label>
                    <Input id="email" name="email" type="email" required />
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="company">Company Name *</label>
                    <Input id="company" name="company" required />
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="website">Company Website</label>
                    <Input id="website" name="website" type="url" placeholder="https://" />
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="partnershipType">Partnership Type *</label>
                    <select id="partnershipType" name="partnershipType" className="w-full p-2 border rounded-md" required>
                      <option value="">Select partnership type</option>
                      <option value="technology">Technology Integration</option>
                      <option value="referral">Referral Partner</option>
                      <option value="reseller">Reseller/Channel Partner</option>
                      <option value="strategic">Strategic Alliance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="companySize">Company Size</label>
                    <select id="companySize" name="companySize" className="w-full p-2 border rounded-md">
                      <option value="">Select company size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-1000">201-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="proposal">Partnership Proposal *</label>
                    <Textarea
                      id="proposal"
                      name="proposal"
                      rows={5}
                      placeholder="Describe your partnership proposal, how you'd like to work together, and the mutual benefits..."
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium" htmlFor="timeline">Expected Timeline</label>
                    <Textarea
                      id="timeline"
                      name="timeline"
                      rows={3}
                      placeholder="When would you like to start this partnership? Any key milestones or deadlines?"
                    />
                  </div>

                  {/* Honeypot (hidden from humans) */}
                  <Input name="honey" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowApplication(false)}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button type="submit" disabled={isSubmitting} className="flex-1">
                      {isSubmitting ? "Submitting..." : "Submit Application"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // ---- Partners directory + CTA ----
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        {/* Our Partners */}
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Our Partners</h1>
          <p className="text-muted-foreground">
            Trusted companies building alongside Kaploosh.
          </p>
        </div>

        {/* Partners Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {PARTNERS.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
              aria-label={`${p.name} — opens in a new tab`}
            >
              <Card className="aspect-square flex flex-col items-center justify-center transition hover:shadow-md hover:border-primary/30">
                <CardContent className="p-3 flex flex-col items-center text-center justify-center h-full">
                  {/* Logo slot */}
                  <div className="w-12 h-12 rounded-md bg-muted/40 grid place-items-center overflow-hidden mb-2">
                    {p.logoSrc ? (
                      <img
                        src={p.logoSrc}
                        alt={`${p.name} logo`}
                        className="w-8 h-8 object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Logo</span>
                    )}
                  </div>

                  {/* Name + Badge */}
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <h3 className="font-medium text-sm">{p.name}</h3>
                    {p.badge && (
                      <Badge variant="secondary" className="px-1 py-0 h-4 text-[10px]">
                        {p.badge}
                      </Badge>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {p.description}
                  </p>

                  {/* CTA */}
                  <div className="inline-flex items-center text-xs font-medium text-primary group-hover:translate-x-0.5 transition">
                    Visit {p.name}
                    <ArrowRight className="ml-1 w-3 h-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>



        {/* Become a Partner */}
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-semibold mb-4">Become a Partner</h2>
          <p className="text-muted-foreground mb-6">
            Want to team up with Kaploosh? Tell us about your product or service and how we can win together.
          </p>
          <Button size="lg" onClick={() => setShowApplication(true)}>
            Apply Now
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
