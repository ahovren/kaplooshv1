"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, Phone, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Turnstile from "@/components/common/Turnstile" // ⬅️ optional but recommended

// tiny visually-hidden class (Tailwind-friendly)
const srOnly = "sr-only absolute -left-[9999px] top-auto w-px h-px overflow-hidden"

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tsToken, setTsToken] = useState<string | null>(null)
  const { toast } = useToast()

  async function verifyTurnstile() {
    // If you want it optional in dev, copy the pattern from signup/login
    if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return process.env.NODE_ENV !== "production"
    if (!tsToken) return false
    try {
      const r = await fetch("/api/turnstile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tsToken }),
      })
      const j = await r.json().catch(() => ({}))
      return !!j?.success
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)

    const form = e.currentTarget
    const first = (form.elements.namedItem("firstName") as HTMLInputElement)?.value.trim().slice(0, 100)
    const last = (form.elements.namedItem("lastName") as HTMLInputElement)?.value.trim().slice(0, 100)
    const email = (form.elements.namedItem("email") as HTMLInputElement)?.value.trim().slice(0, 254)
    const subject = (form.elements.namedItem("subject") as HTMLInputElement)?.value.trim().slice(0, 200)
    const message = (form.elements.namedItem("message") as HTMLTextAreaElement)?.value.trim().slice(0, 5000)
    const honey = (form.elements.namedItem("honey") as HTMLInputElement)?.value

    const name = `${first} ${last}`.trim()

    try {
      // Optional: enforce Turnstile
      const ok = await verifyTurnstile()
      if (!ok) {
        toast({ title: "Verification needed", description: "Please complete the check and try again.", variant: "destructive" })
        return
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: subject ? `${subject}\n\n${message}` : message,
          honey,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to send")

      toast({ title: "Message sent!", description: "We’ll get back to you within 24 hours." })
      form.reset()
      setTsToken(null)
    } catch (err: any) {
      toast({
        title: "Couldn’t send your message",
        description: err?.message || "Please try again in a minute.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
            <p className="text-xl text-muted-foreground">Get in touch with our team. We're here to help.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Send us a message</CardTitle>
                  <CardDescription>Fill out the form below and we'll get back to you as soon as possible.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium" htmlFor="firstName">First Name</label>
                        <Input id="firstName" name="firstName" required autoComplete="given-name" maxLength={100} />
                      </div>
                      <div>
                        <label className="text-sm font-medium" htmlFor="lastName">Last Name</label>
                        <Input id="lastName" name="lastName" required autoComplete="family-name" maxLength={100} />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium" htmlFor="email">Email</label>
                      <Input id="email" name="email" type="email" required autoComplete="email" maxLength={254} />
                    </div>

                    <div>
                      <label className="text-sm font-medium" htmlFor="subject">Subject</label>
                      <Input id="subject" name="subject" required maxLength={200} />
                    </div>

                    <div>
                      <label className="text-sm font-medium" htmlFor="message">Message</label>
                      <Textarea id="message" name="message" rows={5} required maxLength={5000} />
                    </div>

                    {/* Honeypot: in DOM but visually hidden (not display:none) */}
                    <label htmlFor="honey" className={srOnly}>Leave this field empty</label>
                    <Input
                      id="honey"
                      name="honey"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className={srOnly}
                    />

                    {/* Optional Turnstile, strongly recommended in prod */}
                    {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
                      <Turnstile
                        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                        onVerify={(t) => setTsToken(t)}
                        onExpire={() => setTsToken(null)}
                        className="mt-1"
                        theme="auto"
                      />
                    ) : null}

                    <Button type="submit" className="w-full" disabled={isSubmitting || (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !tsToken)}>
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <Mail className="w-6 h-6 text-primary mt-1" />
                    <div>
                      <h3 className="font-semibold">Email</h3>
                      <p className="text-muted-foreground">support@kaploosh.com</p>
                      <p className="text-sm text-muted-foreground">We'll respond within 24 hours</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <Phone className="w-6 h-6 text-primary mt-1" />
                    <div>
                      <h3 className="font-semibold">Phone</h3>
                      <p className="text-muted-foreground">+1 (406) 219-4294</p>
                      <p className="text-sm text-muted-foreground">Mon–Fri 9AM–5PM MT</p> {/* adjust timezone if needed */}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <Clock className="w-6 h-6 text-primary mt-1" />
                    <div>
                      <h3 className="font-semibold">Support Hours</h3>
                      <p className="text-muted-foreground">
                        Monday–Friday: 9:00 AM–5:00 PM MT
                        <br />
                        Saturday–Sunday: Email Support Only
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
