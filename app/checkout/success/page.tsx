"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Download, MessageSquare, Calendar } from "lucide-react"
import Link from "next/link"
import { mockListings } from "@/lib/mock-data"
import { formatCurrency } from "@/lib/utils"

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const listingId = searchParams.get("listing")
  const paymentMethod = searchParams.get("method")
  const [listing, setListing] = useState(null)

  useEffect(() => {
    if (listingId) {
      const foundListing = mockListings.find((l) => l.id === listingId)
      setListing(foundListing || null)
    }
  }, [listingId])

  const orderNumber = `KAP-${Date.now().toString().slice(-6)}`

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-green-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Your order has been submitted and is being processed.</p>
        </div>

        {/* Order Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Order Confirmation
              <Badge variant="secondary">#{orderNumber}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {listing && (
              <>
                <div>
                  <h3 className="font-medium">{listing.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(listing.askingPrice)} •{" "}
                    {paymentMethod === "escrow" ? "Escrow Payment" : "Wire Transfer"}
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Payment Method:</span>
                    <p className="font-medium capitalize">{paymentMethod} Payment</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Order Date:</span>
                    <p className="font-medium">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>What Happens Next?</CardTitle>
          </CardHeader>
          <CardContent>
            {paymentMethod === "escrow" ? (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    1
                  </div>
                  <div>
                    <p className="font-medium">Escrow Setup</p>
                    <p className="text-sm text-muted-foreground">
                      Your funds are securely held in escrow while we verify the asset transfer.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    2
                  </div>
                  <div>
                    <p className="font-medium">Due Diligence Period</p>
                    <p className="text-sm text-muted-foreground">
                      You have 14 days to inspect the business and verify all claims.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    3
                  </div>
                  <div>
                    <p className="font-medium">Asset Transfer</p>
                    <p className="text-sm text-muted-foreground">
                      Once verified, assets are transferred and funds are released to the seller.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    1
                  </div>
                  <div>
                    <p className="font-medium">Wire Transfer Processing</p>
                    <p className="text-sm text-muted-foreground">
                      Your wire transfer is being processed and should complete within 1-2 business days.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    2
                  </div>
                  <div>
                    <p className="font-medium">Seller Notification</p>
                    <p className="text-sm text-muted-foreground">
                      The seller has been notified and will begin the asset transfer process.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                    3
                  </div>
                  <div>
                    <p className="font-medium">Asset Transfer</p>
                    <p className="text-sm text-muted-foreground">
                      Work directly with the seller to complete the business transfer.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <Button variant="outline" className="w-full bg-transparent">
            <Download className="mr-2 h-4 w-4" />
            Download Receipt
          </Button>
          <Button variant="outline" className="w-full bg-transparent">
            <MessageSquare className="mr-2 h-4 w-4" />
            Contact Seller
          </Button>
        </div>

        {/* Support */}
        <Card>
          <CardContent className="pt-6 text-center">
            <h3 className="font-medium mb-2">Need Help?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Our support team is here to help you through the entire process.
            </p>
            <div className="flex justify-center gap-4">
              <Button variant="outline" size="sm">
                <Calendar className="mr-2 h-4 w-4" />
                Schedule Call
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/support">Contact Support</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Back to Dashboard */}
        <div className="text-center mt-8">
          <Button asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
