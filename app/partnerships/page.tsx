"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Users, TrendingUp, Shield, Globe } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PartnershipsPage() {
  const [showApplication, setShowApplication] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Application submitted!",
      description: "We'll review your partnership application and get back to you soon.",
    })

    setIsSubmitting(false)
    setShowApplication(false)
  }

  if (showApplication) {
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
                      <label className="text-sm font-medium">First Name *</label>
                      <Input required />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Last Name *</label>
                      <Input required />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Email *</label>
                    <Input type="email" required />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Company Name *</label>
                    <Input required />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Company Website</label>
                    <Input type="url" placeholder="https://" />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Partnership Type *</label>
                    <select className="w-full p-2 border rounded-md" required>
                      <option value="">Select partnership type</option>
                      <option value="technology">Technology Integration</option>
                      <option value="referral">Referral Partner</option>
                      <option value="reseller">Reseller/Channel Partner</option>
                      <option value="strategic">Strategic Alliance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Company Size</label>
                    <select className="w-full p-2 border rounded-md">
                      <option value="">Select company size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-1000">201-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Partnership Proposal *</label>
                    <Textarea
                      rows={5}
                      placeholder="Describe your partnership proposal, how you'd like to work together, and the mutual benefits..."
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Expected Timeline</label>
                    <Textarea
                      rows={3}
                      placeholder="When would you like to start this partnership? Any key milestones or deadlines?"
                    />
                  </div>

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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h1 className="text-4xl font-bold mb-6">Partnerships</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Join forces with Kaploosh to create innovative solutions for the online business marketplace
          </p>
          <Button size="lg" onClick={() => setShowApplication(true)}>
            Become Our Partner
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center">
            <CardContent className="p-6">
              <Users className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Referral Partners</h3>
              <p className="text-sm text-muted-foreground">Earn commissions by referring clients to our platform</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <TrendingUp className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Technology Partners</h3>
              <p className="text-sm text-muted-foreground">Integrate your services with our marketplace platform</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Service Providers</h3>
              <p className="text-sm text-muted-foreground">
                Offer specialized services to our buyer and seller community
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Globe className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Strategic Alliances</h3>
              <p className="text-sm text-muted-foreground">Long-term partnerships for mutual growth and innovation</p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-muted/50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Why Partner with Kaploosh?</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div>
              <Badge variant="secondary" className="mb-3">
                Growing Market
              </Badge>
              <p className="text-sm text-muted-foreground">
                Join the rapidly expanding online business acquisition market
              </p>
            </div>
            <div>
              <Badge variant="secondary" className="mb-3">
                Trusted Platform
              </Badge>
              <p className="text-sm text-muted-foreground">
                Partner with a secure, reliable marketplace trusted by thousands
              </p>
            </div>
            <div>
              <Badge variant="secondary" className="mb-3">
                Mutual Success
              </Badge>
              <p className="text-sm text-muted-foreground">
                We believe in partnerships that benefit all parties involved
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
