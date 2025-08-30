// app/deal/[id]/page.tsx
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { CheckCircle2, ArrowLeft, ArrowRight, Handshake } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatCurrency } from "@/lib/utils"

// 🔥 Firestore (client)
import { db } from "@/lib/firebase/client"
import { doc, getDoc, Timestamp, DocumentData } from "firebase/firestore"

type Deal = {
  id: string
  listingId: string
  sellerId: string
  buyerId: string
  offerPrice: number
  currency?: "USD"
  status: string
  createdAt?: Date | null
}

function normalizeDeal(id: string, data: DocumentData): Deal {
  const createdAt =
    data.createdAt instanceof Timestamp
      ? data.createdAt.toDate()
      : typeof data.createdAt === "string"
      ? new Date(data.createdAt)
      : null

  return {
    id,
    listingId: data.listingId ?? "",
    sellerId: data.sellerId ?? "",
    buyerId: data.buyerId ?? "",
    offerPrice: Number(data.offerPrice ?? 0),
    currency: data.currency ?? "USD",
    status: data.status ?? "offer_made",
    createdAt,
  }
}

export default function DealThankYouPage() {
  const params = useParams()
  const dealId = String(params.id)

  const [deal, setDeal] = useState<Deal | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const ref = doc(db, "deals", dealId)
        const snap = await getDoc(ref)
        if (cancelled) return
        if (snap.exists()) setDeal(normalizeDeal(snap.id, snap.data()))
      } catch {
        // swallow permission errors; we still render a generic thank-you below
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [dealId])

  const listingHref = deal?.listingId ? `/listing/${deal.listingId}` : "/browse"

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Button asChild variant="ghost" className="mb-6">
        <Link href={listingHref}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      </Button>

      <Card>
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Handshake className="h-6 w-6" />
            <CardTitle>Thank you for your offer!</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            The seller will review your offer and get back to you. We’ve sent a confirmation to your account.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* If we can read the deal, show a little summary */}
          {deal && (
            <>
              <div className="rounded-lg border p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="secondary" className="capitalize">
                    {deal.status.replace("_", " ")}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {deal.createdAt ? deal.createdAt.toLocaleString() : "Just now"}
                  </span>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Offer Amount</p>
                    <p className="font-semibold">
                      {formatCurrency(deal.offerPrice)} {deal.currency ?? "USD"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Deal ID</p>
                    <p className="font-mono text-xs">{deal.id}</p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                What happens next: the seller reviews your offer and may accept, counter, or ask follow-up questions.
                You’ll be notified of any updates.
              </p>
            </>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="flex-1">
              <Link href={listingHref}>
                View Listing
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href="/browse">Keep Browsing</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href="/dashboard">
                Go to Dashboard
                <CheckCircle2 className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
