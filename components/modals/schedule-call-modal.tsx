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
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Clock } from "lucide-react"
import type { Listing } from "@/lib/schemas"

interface ScheduleCallModalProps {
  listing: Listing
  isOpen: boolean
  onClose: () => void
  isAuthenticated: boolean
  onAuthRequired: () => void
}

// Mock available appointment times - in real app, this would come from seller's calendar
const mockAppointmentTimes = [
  { id: "1", date: "2025-01-27", time: "10:00 AM", timezone: "EST" },
  { id: "2", date: "2025-01-27", time: "2:00 PM", timezone: "EST" },
  { id: "3", date: "2025-01-28", time: "11:00 AM", timezone: "EST" },
  { id: "4", date: "2025-01-28", time: "3:00 PM", timezone: "EST" },
  { id: "5", date: "2025-01-29", time: "9:00 AM", timezone: "EST" },
  { id: "6", date: "2025-01-29", time: "1:00 PM", timezone: "EST" },
]

export function ScheduleCallModal({
  listing,
  isOpen,
  onClose,
  isAuthenticated,
  onAuthRequired,
}: ScheduleCallModalProps) {
  const [selectedTime, setSelectedTime] = useState("")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isAuthenticated) {
      onAuthRequired()
      return
    }

    if (!selectedTime) {
      toast({
        title: "Please select a time",
        description: "Choose an available appointment time.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // TODO: Implement actual appointment scheduling
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API call

      const appointment = mockAppointmentTimes.find((t) => t.id === selectedTime)

      toast({
        title: "Call scheduled successfully!",
        description: `Your call is scheduled for ${appointment?.date} at ${appointment?.time} ${appointment?.timezone}.`,
      })

      onClose()
      setSelectedTime("")
      setMessage("")
    } catch (error) {
      toast({
        title: "Failed to schedule call",
        description: "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule a Call</DialogTitle>
          <DialogDescription>Book a call with the seller of "{listing.title}"</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <Label>Available Times</Label>
            <RadioGroup value={selectedTime} onValueChange={setSelectedTime}>
              {mockAppointmentTimes.map((appointment) => (
                <div key={appointment.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={appointment.id} id={appointment.id} />
                  <Label
                    htmlFor={appointment.id}
                    className="flex items-center gap-2 cursor-pointer flex-1 p-2 rounded-lg hover:bg-muted/50"
                  >
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{formatDate(appointment.date)}</span>
                    <Clock className="h-4 w-4 text-muted-foreground ml-auto" />
                    <span>
                      {appointment.time} {appointment.timezone}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="call-message">Message (Optional)</Label>
            <Textarea
              id="call-message"
              placeholder="Let the seller know what you'd like to discuss..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          <div className="bg-muted/50 p-3 rounded-lg text-sm">
            <p className="font-medium mb-1">Call Details:</p>
            <p className="text-muted-foreground">
              • 30-minute video call via Zoom • You'll receive a calendar invite with the meeting link • The seller will
              contact you if they need to reschedule
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Scheduling..." : "Schedule Call"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
