// app/listing/[id]/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { DollarSign, TrendingUp, Users, Calendar, CheckCircle, ArrowLeft } from "lucide-react"
import { createDealForListing } from "@/lib/deals.client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import { GatedContent } from "@/components/nda/gated-content"
import { ConversationStarter } from "@/components/chat/conversation-starter"
import { MakeOfferModal } from "@/components/modals/make-offer-modal"
import { ScheduleCallModal } from "@/components/modals/schedule-call-modal"

import { formatCurrency, formatNumber, calculateMultiple, formatDate } from "@/lib/utils"
import { useAuth } from "@/lib/use-auth"
import { useToast } from "@/hooks/use-toast"

import type { Listing } from "@/lib/types"
import { subscribeListing, getUserProfile, hasSignedNDA, signNDA } from "@/lib/listings.service"
import { set } from "date-fns"

// ---------- Adapt our Listing to the stricter props some components expect ----------
type ExternalStatus = "live" | "pending" | "sold" | "draft" | "under_offer"
type ExternalCategory =
  | "content"
  | "ecommerce"
  | "saas"
  | "marketplace"
  | "mobile-app"
  | "newsletter"
  | "affiliate"
  | "dropshipping"
  | "other"
type ExternalMonetization =
  | "subscription"
  | "one-time"
  | "advertising"
  | "affiliate"
  | "ecommerce"
  | "freemium"
  | "marketplace"
  | "other"

// Child components' exact availability unions:
type DayUnion = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"
type TZUnion = "EST" | "CST" | "MST" | "PST" | "UTC"
type ExternalAvailability = { time: string; day: DayUnion; timezone: TZUnion }

function toExternalStatus(s: import("@/lib/types").Listing["status"]): ExternalStatus {
  if (s === "paused") return "draft"
  return s as ExternalStatus
}

function toExternalCategory(c: import("@/lib/types").Listing["category"] | string): ExternalCategory {
  switch (c) {
    case "content":
    case "ecommerce":
    case "saas":
    case "marketplace":
    case "mobile-app":
    case "newsletter":
    case "affiliate":
    case "dropshipping":
    case "other":
      return c
    default:
      return "other"
  }
}

function toExternalMonetization(m: import("@/lib/types").Listing["monetization"] | string): ExternalMonetization {
  switch (m) {
    case "subscription":
    case "one-time":
    case "advertising":
    case "affiliate":
    case "ecommerce":
    case "freemium":
    case "marketplace":
    case "other":
      return m
    default:
      return "other"
  }
}

function toDayUnion(d: string | undefined): DayUnion {
  const v = (d || "").toLowerCase()
  if (["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].includes(v)) {
    return v as DayUnion
  }
  return "monday"
}

function toTZUnion(tz: string | undefined): TZUnion {
  switch (tz) {
    case "EST":
    case "CST":
    case "MST":
    case "PST":
    case "UTC":
      return tz
    default:
      return "UTC"
  }
}

/** Coerce whatever we have into the stricter availability array */
function toExternalAvailability(arr: any): ExternalAvailability[] {
  if (!Array.isArray(arr)) return []
  return arr.map((slot) => ({
    time: String(slot?.time ?? "").trim() || "9:00 AM",
    day: toDayUnion(slot?.day),
    timezone: toTZUnion(slot?.timezone),
  }))
}

/** Build the external shape for components that require stricter unions */
type ExternalListing = Omit<import("@/lib/types").Listing, "status" | "category" | "monetization" | "availableCallTimes"> & {
  status: ExternalStatus
  category: ExternalCategory
  monetization: ExternalMonetization
  availableCallTimes: ExternalAvailability[] // <-- not optional
}

function toExternalListing(l: import("@/lib/types").Listing): ExternalListing {
  return {
    ...l,
    status: toExternalStatus(l.status),
    category: toExternalCategory(l.category),
    monetization: toExternalMonetization(l.monetization),
    availableCallTimes: toExternalAvailability((l as any).availableCallTimes),
  }
}

// Wider local type for seller so photoURL/displayName compile
type SellerProfile = {
  uid: string
  role?: string | null
  createdAt?: any
  displayName?: string | null
  photoURL?: string | null
}

export default function ListingDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const listingId = params.id as string

  const [listing, setListing] = useState<Listing | null>(null)
  const [seller, setSeller] = useState<SellerProfile | null>(null)
  const [hasNDA, setHasNDA] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [showCallModal, setShowCallModal] = useState(false)

  const { user, isAuthenticated, loading } = useAuth()
  const authChecked = !loading
  const { toast } = useToast()

  // Subscribe to listing
  useEffect(() => {
    if (!listingId) return
    const unsub = subscribeListing(listingId, (doc: Listing | null) => setListing(doc))
    return () => unsub?.()
  }, [listingId])

useEffect(() => {
  let cancelled = false;
  (async () => {
    
    if (!cancelled && listing?.ownerId && authChecked && isAuthenticated) {
      try {
        const prof = await getUserProfile(listing.ownerId)
        if (!cancelled) setSeller(prof)
      } catch {
        if (!cancelled) setSeller(null)
      }
    } else {
      
      if (!cancelled) setSeller(null)
    }

    if (!cancelled && authChecked && isAuthenticated && user && listing) {
      try {
        const ok = await hasSignedNDA(user.uid, listingId)
        if (!cancelled) setHasNDA(ok)
      } catch {
        if (!cancelled) setHasNDA(false)
      }
    } else {
      if (!cancelled) setHasNDA(false)
    }
  })()
  return () => { cancelled = true }
}, [listing, authChecked, isAuthenticated, user, listingId])

  const handleNDASign = async (_data?: any) => {
    await signNDA({ listingId, termsVersion: "1.0" })
    setHasNDA(true)
  }

  const handleAuthRequired = () => {
    toast({ title: "Authentication required", description: "Please log in to continue." })
    router.push("/auth/login")
  }

  const handleRequestMoreInfo = () => {
    if (!isAuthenticated) {
      handleAuthRequired()
      return
    }
    if (seller) {
      router.push(`/messages?start=${seller.uid}&listing=${listingId}`)
    }
  }

  // when the buyer submits an offer from the modal
  const onSubmitOffer = async (
    amount: number,
    extra?: { contingencies?: string; closingDateTarget?: Date | null }
  ) => {
    if (!isAuthenticated) {
      handleAuthRequired()
      return
    }
    if (!listing) return

    try {
      const dealId = await createDealForListing({
        listingId,
        sellerId: listing.ownerId,
        offerPrice: Number(amount),
        contingencies: extra?.contingencies ?? "",
        closingDateTarget: extra?.closingDateTarget ?? null,
      })

      setShowOfferModal(false)
      router.push(`/deal/${dealId}`)
    } catch (e: any) {
      console.error(e)
      toast({
        title: "Couldn’t submit offer",
        description: e?.message ?? "Please try again.",
        variant: "destructive",
      })
    }
  }

  const multiple = useMemo(
    () => (listing ? calculateMultiple(listing.askingPrice, listing.revenue) : 0),
    [listing],
  )

  if (!listing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Listing Not Found</h1>
          <p className="text-muted-foreground mb-4">
            The listing you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/browse">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Browse
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  // External view for strict children
  const listingView: ExternalListing = toExternalListing(listing)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/browse">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Browse
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary" className="capitalize">
                {listing.category}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {listing.monetization}
              </Badge>
              <Badge variant={listing.status === "live" ? "default" : "secondary"} className="capitalize">
                {listing.status.replace("_", " ")}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold mb-4">{listing.title}</h1>
            <p className="text-lg text-muted-foreground">{listing.summary}</p>
          </div>

          {/* Key Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Key Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <DollarSign className="h-8 w-8" />
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(listing.askingPrice)}</p>
                    <p className="text-muted-foreground">Asking Price</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-8 w-8" />
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(listing.revenue)}</p>
                    <p className="text-muted-foreground">Annual Revenue</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8" />
                  <div>
                    <p className="text-2xl font-bold">{formatNumber(listing.traffic)}</p>
                    <p className="text-muted-foreground">Monthly Traffic</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-8 w-8" />
                  <div>
                    <p className="text-2xl font-bold">{multiple}x</p>
                    <p className="text-muted-foreground">Revenue Multiple</p>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-semibold">{formatCurrency(listing.profit)}</p>
                  <p className="text-muted-foreground">Annual Profit</p>
                </div>
                <div>
                  <p className="font-semibold">{formatCurrency(listing.trailing12)}</p>
                  <p className="text-muted-foreground">Trailing 12 Months</p>
                </div>
                <div>
                  <p className="font-semibold">
                    {listing.revenue ? Math.round((listing.profit / listing.revenue) * 100) : 0}%
                  </p>
                  <p className="text-muted-foreground">Profit Margin</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tech Stack */}
          <Card>
            <CardHeader>
              <CardTitle>Technology Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {listing.techStack.map((tech) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Assets Included */}
          <Card>
            <CardHeader>
              <CardTitle>Assets Included</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-2">
                {listing.assets.map((asset) => (
                  <div key={asset} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    <span className="capitalize">{asset.replace("-", " ")}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pass the stricter external listing here */}
          <GatedContent
            listing={listingView}
            isAuthenticated={isAuthenticated}
            authChecked={authChecked}
            hasSignedNDA={hasNDA}
            onNDASign={handleNDASign}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {seller && (
            <Card>
              <CardHeader>
                <CardTitle>Seller Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar>
                    <AvatarImage src={seller.photoURL || "/placeholder.svg"} alt={seller.displayName || "Seller"} />
                    <AvatarFallback>{seller.displayName?.charAt(0) ?? "S"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{seller.displayName || "Seller"}</p>
                    <p className="text-sm text-muted-foreground capitalize">{seller.role || "user"}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Member since {seller.createdAt ? formatDate(seller.createdAt) : "—"}
                </p>
                <div className="space-y-2">
                  {/* IMPORTANT: ConversationStarter wants your real Listing, not the coerced one */}
                  <ConversationStarter listing={listing} sellerId={seller.uid} />
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowOfferModal(true)}>
                    Make Offer
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}


        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Interested in this business?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Make Offer — visible to any signed-in non-owner */}
            {user && user.uid !== listing.ownerId && (
              <Button
                className="w-full"
                onClick={() => {
                  // Wait for auth to finish resolving; if not logged in, route to login
                  if (!authChecked) return;
                  if (!isAuthenticated) return handleAuthRequired();
                  setShowOfferModal(true);
                }}
              >
                Make Offer
              </Button>
            )}

          <Button variant="outline" className="w-full bg-transparent" onClick={handleRequestMoreInfo}>
            Request More Information
          </Button>

          <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowCallModal(true)}>
            Schedule Call
          </Button>
        </CardContent>
      </Card>


          {/* Listing Details */}
          <Card>
            <CardHeader>
              <CardTitle>Listing Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Listed</span>
                <span>{listing.createdAt ? formatDate(listing.createdAt) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated</span>
                <span>{listing.updatedAt ? formatDate(listing.updatedAt) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="outline" className="capitalize">
                  {listing.status.replace("_", " ")}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">NDA Required</span>
                <span>{listing.ndaRequired ? "Yes" : "No"}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Both modals expect the stricter union types → pass listingView */}
      <MakeOfferModal
        listing={listingView}
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        isAuthenticated={isAuthenticated}
        onAuthRequired={handleAuthRequired}
        onSubmit={onSubmitOffer}  // wired up
      />

      <ScheduleCallModal
        listing={listingView}
        isOpen={showCallModal}
        onClose={() => setShowCallModal(false)}
        isAuthenticated={isAuthenticated}
        onAuthRequired={handleAuthRequired}
      />
    </div>
  )
}
