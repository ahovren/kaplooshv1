"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Shield, CreditCard, Building, AlertCircle, CheckCircle } from "lucide-react"
import Link from "next/link"
import { mockListings, mockUsers } from "@/lib/mock-data"
import { formatCurrency } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import type { Listing, User } from "@/lib/schemas"

type PaymentMethod = "escrow" | "wire"

export default function CheckoutPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const listingId = params.id as string

  const [listing, setListing] = useState<Listing | null>(null)
  const [seller, setSeller] = useState<User | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("escrow")
  const [buyerInfo, setBuyerInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  })
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    const foundListing = mockListings.find((l) => l.id === listingId)
    if (foundListing) {
      setListing(foundListing)
      const foundSeller = mockUsers.find((u) => u.uid === foundListing.ownerId)
      setSeller(foundSeller || null)
    }
  }, [listingId])

  const escrowFee = listing ? Math.round(listing.askingPrice * 0.025) : 0 // 2.5% escrow fee
  const wireFee = 50 // Fixed wire transfer fee
  const totalAmount = listing ? listing.askingPrice + (paymentMethod === "escrow" ? escrowFee : wireFee) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!listing || !agreedToTerms) return

    setProcessing(true)
    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000))

      toast({
        title: "Order Submitted Successfully!",
        description: `Your ${paymentMethod} payment has been initiated. You'll receive confirmation details shortly.`,
      })

      // Redirect to success page
      router.push(`/checkout/success?listing=${listing.id}&method=${paymentMethod}`)
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "There was an error processing your payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  if (!listing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Listing Not Found</h1>
          <Button asChild>
            <Link href="/browse">Back to Browse</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" asChild className="mb-6">
        <Link href={`/listing/${listing.id}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listing
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Buyer Information */}
            <Card>
              <CardHeader>
                <CardTitle>Buyer Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={buyerInfo.fullName}
                      onChange={(e) => setBuyerInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={buyerInfo.email}
                      onChange={(e) => setBuyerInfo((prev) => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={buyerInfo.phone}
                      onChange={(e) => setBuyerInfo((prev) => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="company">Company (Optional)</Label>
                    <Input
                      id="company"
                      value={buyerInfo.company}
                      onChange={(e) => setBuyerInfo((prev) => ({ ...prev, company: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="message">Message to Seller (Optional)</Label>
                  <Textarea
                    id="message"
                    placeholder="Any questions or additional information for the seller..."
                    value={buyerInfo.message}
                    onChange={(e) => setBuyerInfo((prev) => ({ ...prev, message: e.target.value }))}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                  <div className="space-y-4">
                    {/* Escrow Option */}
                    <div className="flex items-start space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="escrow" id="escrow" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="escrow" className="flex items-center gap-2 font-medium cursor-pointer">
                          <Shield className="h-5 w-5 text-green-600" />
                          Escrow Payment
                          <Badge variant="secondary">Recommended</Badge>
                        </Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          Secure payment held by a third party until transaction is complete. Includes buyer protection
                          and dispute resolution.
                        </p>
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Fee: {formatCurrency(escrowFee)} (2.5%)</span>
                        </div>
                      </div>
                    </div>

                    {/* Wire Transfer Option */}
                    <div className="flex items-start space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="wire" id="wire" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="wire" className="flex items-center gap-2 font-medium cursor-pointer">
                          <Building className="h-5 w-5 text-blue-600" />
                          Wire Transfer
                        </Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          Direct bank-to-bank transfer. Faster for large amounts but requires more trust between
                          parties.
                        </p>
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Fee: {formatCurrency(wireFee)} (Fixed)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </RadioGroup>

                {/* Payment Method Details */}
                {paymentMethod === "escrow" && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-green-900">Escrow Protection</h4>
                        <ul className="text-sm text-green-800 mt-1 space-y-1">
                          <li>• Funds held securely until asset transfer is verified</li>
                          <li>• 14-day inspection period for due diligence</li>
                          <li>• Dispute resolution service included</li>
                          <li>• Full refund if seller cannot deliver as promised</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "wire" && (
                  <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-amber-900">Wire Transfer Notice</h4>
                        <ul className="text-sm text-amber-800 mt-1 space-y-1">
                          <li>• Payment is direct and immediate</li>
                          <li>• Limited buyer protection compared to escrow</li>
                          <li>• Recommended for established seller relationships</li>
                          <li>• Ensure all due diligence is completed first</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Terms and Conditions */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                  />
                  <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                    I agree to the{" "}
                    <Link href="/legal/terms" className="text-blue-600 hover:underline">
                      Terms of Service
                    </Link>
                    ,{" "}
                    <Link href="/legal/privacy" className="text-blue-600 hover:underline">
                      Privacy Policy
                    </Link>
                    , and{" "}
                    <Link href="/legal/purchase-agreement" className="text-blue-600 hover:underline">
                      Purchase Agreement
                    </Link>
                    . I understand that this purchase is subject to due diligence and asset verification.
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button type="submit" size="lg" className="w-full" disabled={!agreedToTerms || processing}>
              {processing ? (
                "Processing..."
              ) : (
                <>
                  <CreditCard className="mr-2 h-5 w-5" />
                  Complete Purchase - {formatCurrency(totalAmount)}
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium">{listing.title}</h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {listing.category} • {listing.monetization}
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Listing Price</span>
                  <span>{formatCurrency(listing.askingPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{paymentMethod === "escrow" ? "Escrow Fee (2.5%)" : "Wire Transfer Fee"}</span>
                  <span>{formatCurrency(paymentMethod === "escrow" ? escrowFee : wireFee)}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-medium text-lg">
                <span>Total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Seller Info */}
          {seller && (
            <Card>
              <CardHeader>
                <CardTitle>Seller</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="font-medium">{seller.displayName.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-medium">{seller.displayName}</p>
                    <p className="text-sm text-muted-foreground capitalize">{seller.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Notice */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-2">
                <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-sm">Secure Transaction</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your payment information is encrypted and secure. All transactions are monitored for fraud
                    protection.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
