// app/sell/thanks/[id]/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { getFirebase } from "@/lib/firebase"
import { doc, getDoc } from "firebase/firestore"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, CalendarDays, Clock, Rocket, ArrowRight } from "lucide-react"

const GO_LIVE_LABEL = "October 1, 2025"

function clean(s: unknown, max = 120) {
  return typeof s === "string" ? s.replace(/[\u0000-\u001F]+/g, "").trim().slice(0, max) : ""
}
function humanize(s: unknown) {
  if (typeof s !== "string" || !s) return ""
  return s
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function ListingThanksPage() {
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [authNeeded, setAuthNeeded] = useState(false)

  const [title, setTitle] = useState<string>("Your Listing")
  const [category, setCategory] = useState<string | null>(null)
  const [monetization, setMonetization] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    async function run() {
      try {
        const safeId = String(id || "").trim()
        if (!safeId) {
          if (isMounted) setNotFound(true)
          return
        }
        const { db } = getFirebase()
        const snap = await getDoc(doc(db, "listings", safeId))
        if (!isMounted) return
        if (!snap.exists()) {
          setNotFound(true)
          return
        }
        const data = snap.data() as any
        setTitle(clean(data?.title, 140) || "Your Listing")
        setCategory(data?.category ? humanize(String(data.category)) : null)
        // support both field names
        const m = data?.monetization ?? data?.monetizationModel
        setMonetization(m ? humanize(String(m)) : null)
      } catch (err: any) {
        // likely permission denied if user isn’t the owner and listing isn’t public
        setAuthNeeded(true)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    run()
    return () => { isMounted = false }
  }, [id])

  const listingId = useMemo(() => String(id || "").trim(), [id])

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-cyan-500 px-6 py-12 shadow-lg">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-black/10 blur-2xl" />

        <div className="relative z-10 flex items-start gap-4">
          <div className="mt-1">
            <CheckCircle2 className="h-10 w-10 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Thanks! Your submission is in review.
            </h1>
            <p className="mt-2 text-white/90">
              We received your Seller Broker Agreement and listing details. Our team will complete a
              quick verification and get you queued for launch.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {category ? <Badge variant="secondary" className="bg-white/90 text-emerald-800">{category}</Badge> : null}
              {monetization ? <Badge variant="secondary" className="bg-white/90 text-emerald-800">{monetization}</Badge> : null}
              {listingId ? <Badge variant="secondary" className="bg-white/90 text-emerald-800">ID: {listingId}</Badge> : null}
            </div>
          </div>
        </div>
      </div>

      {/* Not found / auth states */}
      {!loading && notFound && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>We couldn’t find that listing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              It may have been removed, or you may have followed an invalid link.
            </p>
            <div className="flex gap-3">
              <Button asChild variant="outline"><Link href="/dashboard">Go to Dashboard</Link></Button>
              <Button asChild><Link href="/sell/create">Create a new listing</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && authNeeded && !notFound && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Sign in to view your listing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              This draft is only visible to its owner. Please sign in to continue.
            </p>
            <Button asChild>
              <Link href={`/auth/login?next=${encodeURIComponent(`/sell/thanks/${listingId}`)}`}>Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main card (only if we have something to show and no errors) */}
      {!loading && !notFound && !authNeeded && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex flex-col">
              <span className="text-xl">{title}</span>
              <span className="mt-1 text-sm font-normal text-muted-foreground">
                Status: <span className="font-medium text-emerald-600">In Review</span>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-xl border p-4">
                <CalendarDays className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium">Go-Live Window</p>
                  <p className="text-sm text-muted-foreground">{GO_LIVE_LABEL}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border p-4">
                <Clock className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium">Review ETA</p>
                  <p className="text-sm text-muted-foreground">usually &lt; 48 hours</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border p-4">
                <Rocket className="mt-0.5 h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium">Visibility</p>
                  <p className="text-sm text-muted-foreground">Featured at launch</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="rounded-xl border p-4">
              <p className="text-sm font-medium mb-2">What happens next?</p>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
                <li>We sanity-check your info (accuracy, clarity, compliance).</li>
                <li>If needed, we’ll email you for a quick clarification.</li>
                <li>Your listing is queued to publish on <strong>{GO_LIVE_LABEL}</strong>.</li>
                <li>Once live, buyers can request NDA and schedule intro calls.</li>
              </ol>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href={`/sell/${listingId}`}>
                  View draft preview <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href={`/sell/create?from=${encodeURIComponent(`/sell/thanks/${listingId}`)}`}>
                  Submit another listing
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* tiny state note */}
      {loading && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Loading listing details…
        </p>
      )}
    </div>
  )
}
