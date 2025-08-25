"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { GatedContent } from "@/components/nda/gated-content"
import { ConversationStarter } from "@/components/chat/conversation-starter"
import { MakeOfferModal } from "@/components/modals/make-offer-modal"
import { ScheduleCallModal } from "@/components/modals/schedule-call-modal"
import { DollarSign, TrendingUp, Users, Calendar, CheckCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { mockListings, mockUsers } from "@/lib/mock-data"
import { formatCurrency, formatNumber, calculateMultiple, formatDate } from "@/lib/utils"
import { ndaService } from "@/lib/nda-service"
import { useAuth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import type { Listing, User, SignNDA } from "@/lib/schemas"

export default function ListingDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const listingId = params.id as string
  const [listing, setListing] = useState<Listing | null>(null)
  const [seller, setSeller] = useState<User | null>(null)
  const [hasSignedNDA, setHasSignedNDA] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [showCallModal, setShowCallModal] = useState(false)
  const { user, isAuthenticated } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    // Find listing and seller
    const foundListing = mockListings.find((l) => l.id === listingId)
    if (foundListing) {
      setListing(foundListing)
      const foundSeller = mockUsers.find((u) => u.uid === foundListing.ownerId)
      setSeller(foundSeller || null)
    }

    // Check NDA status
    if (isAuthenticated && foundListing && user) {
      checkNDAStatus()
    }
  }, [listingId, isAuthenticated, user])

  const checkNDAStatus = async () => {
    if (!user) return

    try {
      const nda = await ndaService.checkNDA(user.uid, listingId)
      setHasSignedNDA(nda !== null)
    } catch (error) {
      console.error("Failed to check NDA status:", error)
    }
  }

  const handleNDASign = async (data: SignNDA) => {
    if (!user) return

    try {
      await ndaService.signNDA(user.uid, data)
      setHasSignedNDA(true)
    } catch (error) {
      throw new Error("Failed to sign NDA")
    }
  }

  const handleAuthRequired = () => {
    toast({
      title: "Authentication required",
      description: "Please log in to continue.",
    })
    router.push("/auth/login")
  }

  const handleRequestMoreInfo = () => {
    if (!isAuthenticated) {
      handleAuthRequired()
      return
    }

    // Navigate to chat with seller
    if (seller) {
      router.push(`/messages?start=${seller.uid}&listing=${listingId}`)
    }
  }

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

  const multiple = calculateMultiple(listing.askingPrice, listing.revenue)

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
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(listing.askingPrice)}</p>
                    <p className="text-muted-foreground">Asking Price</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{formatCurrency(listing.revenue)}</p>
                    <p className="text-muted-foreground">Annual Revenue</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold">{formatNumber(listing.traffic)}</p>
                    <p className="text-muted-foreground">Monthly Traffic</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-8 w-8 text-orange-600" />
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
                  <p className="font-semibold">{Math.round((listing.profit / listing.revenue) * 100)}%</p>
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
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="capitalize">{asset.replace("-", " ")}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <GatedContent
            listing={listing}
            isAuthenticated={isAuthenticated}
            hasSignedNDA={hasSignedNDA}
            onNDASign={handleNDASign}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Seller Info */}
          {seller && (
            <Card>
              <CardHeader>
                <CardTitle>Seller Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar>
                    <AvatarImage src={seller.photoURL || "/placeholder.svg"} alt={seller.displayName} />
                    <AvatarFallback>{seller.displayName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{seller.displayName}</p>
                    <p className="text-sm text-muted-foreground capitalize">{seller.role}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">Member since {formatDate(seller.createdAt)}</p>
                <div className="space-y-2">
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
              <Button asChild className="w-full">
                <Link href={`/checkout/${listing.id}`}>Proceed to Checkout</Link>
              </Button>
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
                <span>{formatDate(listing.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated</span>
                <span>{formatDate(listing.updatedAt)}</span>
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

      <MakeOfferModal
        listing={listing}
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        isAuthenticated={isAuthenticated}
        onAuthRequired={handleAuthRequired}
      />

      <ScheduleCallModal
        listing={listing}
        isOpen={showCallModal}
        onClose={() => setShowCallModal(false)}
        isAuthenticated={isAuthenticated}
        onAuthRequired={handleAuthRequired}
      />
    </div>
  )
}
