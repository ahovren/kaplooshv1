"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { MessageCircle } from "lucide-react"
import type { Listing } from "@/lib/types"
import { useAuth } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

interface ConversationStarterProps {
  listing: Listing
  sellerId: string
}

export function ConversationStarter({ listing, sellerId }: ConversationStarterProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [message, setMessage] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleStartConversation = async () => {
    if (!user || !message.trim()) return

    setLoading(true)
    try {
      // Simulate API call to start conversation
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Message sent!",
        description: "Your message has been sent to the seller.",
      })

      setIsOpen(false)
      setMessage("")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (!user || user.uid === sellerId) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
          <MessageCircle className="h-4 w-4 mr-2" />
          Contact Seller
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact Seller</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-sm">{listing.title}</h4>
            <p className="text-sm text-gray-600">${listing.askingPrice.toLocaleString()}</p>
          </div>

          <div>
            <label className="text-sm font-medium">Your message</label>
            <Textarea
              placeholder="Hi, I'm interested in your business listing..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1"
              rows={4}
            />
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleStartConversation} disabled={!message.trim() || loading} className="flex-1">
              {loading ? "Sending..." : "Send Message"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
