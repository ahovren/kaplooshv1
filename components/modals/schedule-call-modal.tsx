"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { auth, db } from "@/lib/firebase/client"
import {
  collection,
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
  DocumentData,
} from "firebase/firestore"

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
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"

type DayUnion = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"
type TZUnion = "EST" | "CST" | "MST" | "PST" | "UTC"
type AvailabilitySlot = { day: DayUnion; time: string; timezone: TZUnion }

interface ScheduleCallModalProps {
  listing: {
    id: string
    title: string
    ownerId: string
    // we ignore listing.availableCallTimes on purpose and read from sellerSettings
  }
  isOpen: boolean
  onClose: () => void
  isAuthenticated: boolean
  onAuthRequired: () => void
}

const DAY_LABEL: Record<DayUnion, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
}

export function ScheduleCallModal({
  listing,
  isOpen,
  onClose,
  isAuthenticated,
  onAuthRequired,
}: ScheduleCallModalProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [slots, setSlots] = useState<AvailabilitySlot[]>([])
  const [selected, setSelected] = useState<string>("")
  const [submitting, setSubmitting] = useState(false)

  // Fetch seller availability from sellerSettings/{ownerId}
  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!listing?.ownerId) return
      setLoading(true)
      try {
        const ref = doc(db, "sellerSettings", listing.ownerId)
        const snap = await getDoc(ref)
        if (cancelled) return
        if (snap.exists()) {
          const data = snap.data() as DocumentData
          const arr = Array.isArray(data?.availableCallTimes) ? (data.availableCallTimes as AvailabilitySlot[]) : []
          setSlots(arr)
        } else {
          setSlots([])
        }
      } catch (e: any) {
        console.error("Failed to load seller availability:", e)
        setSlots([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (isOpen) run()
    return () => {
      cancelled = true
    }
  }, [isOpen, listing?.ownerId])

  // Group by day for nicer UI
  const grouped = useMemo(() => {
    const map = new Map<DayUnion, AvailabilitySlot[]>()
    for (const s of slots) {
      const d = (s.day || "monday") as DayUnion
      if (!map.has(d)) map.set(d, [])
      map.get(d)!.push(s)
    }
    // sort days Mon..Sun and times roughly by hour (string sort is fine for hh:mm AM/PM)
    const order: DayUnion[] = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]
    const out: Array<{ day: DayUnion; items: AvailabilitySlot[] }> = []
    for (const d of order) {
      const items = (map.get(d) ?? []).slice().sort((a,b) => a.time.localeCompare(b.time))
      if (items.length) out.push({ day: d, items })
    }
    return out
  }, [slots])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) {
      onAuthRequired()
      return
    }
    if (!selected) {
      toast({ title: "Pick a time", description: "Please select a time slot to request a call.", variant: "destructive" })
      return
    }
    try {
      setSubmitting(true)
      const u = auth.currentUser
      if (!u) throw new Error("Not authenticated")

      // decode selection: we encode as `${day}|${time}|${timezone}`
      const [day, time, timezone] = selected.split("|") as [DayUnion, string, TZUnion]

      await addDoc(collection(db, "call_requests"), {
        listingId: listing.id,
        sellerId: listing.ownerId,
        buyerId: u.uid,
        slot: { day, time, timezone },
        status: "requested", // requested -> confirmed -> completed / cancelled
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      toast({
        title: "Call requested",
        description: "We’ve sent your request to the seller. You’ll be notified once it’s confirmed.",
      })
      onClose()
      setSelected("")
    } catch (err: any) {
      console.error(err)
      toast({
        title: "Couldn’t schedule call",
        description: err?.message ?? "Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule a Call</DialogTitle>
          <DialogDescription>
            Pick one of the seller’s available times for <span className="font-semibold">“{listing.title}”</span>.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-sm text-muted-foreground">Loading availability…</div>
        ) : grouped.length === 0 ? (
          <div className="py-8 text-sm text-muted-foreground">
            The seller hasn’t added availability yet. Try sending a message instead.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <RadioGroup value={selected} onValueChange={setSelected} className="space-y-4">
              {grouped.map(({ day, items }, idx) => (
                <div key={day}>
                  {idx > 0 && <Separator className="my-3" />}
                  <div className="mb-2 font-medium">{DAY_LABEL[day]}</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {items.map((slot, i) => {
                      const val = `${day}|${slot.time}|${slot.timezone}`
                      return (
                        <Label
                          key={`${day}-${i}-${slot.time}`}
                          htmlFor={val}
                          className="border rounded-lg p-3 flex items-center justify-between cursor-pointer hover:bg-muted/50"
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem id={val} value={val} />
                            <div className="text-sm">
                              <div className="font-medium">{slot.time}</div>
                              <div className="text-muted-foreground">{slot.timezone}</div>
                            </div>
                          </div>
                        </Label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </RadioGroup>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} className="bg-transparent">
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !selected}>
                {submitting ? "Requesting…" : "Request Call"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
