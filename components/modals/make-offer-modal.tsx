"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { formatCurrency } from "@/lib/utils"
import type { Listing } from "@/lib/schemas"

interface MakeOfferModalProps {
  listing: Listing
  isOpen: boolean
  onClose: () => void
  isAuthenticated: boolean
  onAuthRequired: () => void
}

export function MakeOfferModal({ listing, isOpen, onClose, isAuthenticated, onAuthRequired }: MakeOfferModalProps) {
  const [offerAmount, setOfferAmount] = useState("")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isAuthenticated) {
      onAuthRequired()
      return
    }

    if (!offerAmount || Number.parseFloat(offerAmount) <= 0) {
      toast({
        title: "Invalid offer amount",
        description: "Please enter a valid offer amount.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // TODO: Implement actual offer submission
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call

      toast({
        title: "Offer submitted successfully!",
        description: "The seller will be notified of your offer.",
      })

      onClose()
      setOfferAmount("")
      setMessage("")
    } catch (error) {
      toast({
        title: "Failed to submit offer",
        description: "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const offerPercentage = offerAmount ? ((Number.parseFloat(offerAmount) / listing.askingPrice) * 100).toFixed(1) : "0"

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Make an Offer</DialogTitle>
          <DialogDescription>Submit your offer for "{listing.title}"</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="offer-amount">Offer Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="offer-amount"
                type="number"
                placeholder="0"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                className="pl-8"
                min="1"
                step="1000"
              />
            </div>
            {offerAmount && (
              <div className="text-sm text-muted-foreground">
                Your offer: {formatCurrency(Number.parseFloat(offerAmount))} ({offerPercentage}% of asking price)
              </div>
            )}
          </div>

          <div className="bg-muted/50 p-3 rounded-lg text-sm">
            <div className="flex justify-between mb-1">
              <span>Asking Price:</span>
              <span className="font-semibold">{formatCurrency(listing.askingPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span>Annual Revenue:</span>
              <span>{formatCurrency(listing.revenue)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="offer-message">Message (Optional)</Label>
            <Textarea
              id="offer-message"
              placeholder="Add a personal message to your offer..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Offer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
