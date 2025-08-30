// app/call/[id]/page.tsx
"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ExternalLink, Loader2, LinkIcon, ShieldCheck } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth"

import { db } from "@/lib/firebase/client"
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore"

type CallDoc = {
  id: string
  listingId: string
  sellerId: string
  buyerId: string
  status: "requested" | "confirmed" | "completed" | "cancelled"
  slot: { startISO: string; endISO: string; timezone: "EST" | "CST" | "MST" | "PST" | "UTC" }
  meetingUrl?: string | null
  provider?: "daily" | "livekit" | "twilio" | null
  notes?: string
}

export default function CallDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [call, setCall] = useState<CallDoc | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const { toast } = useToast()
  const { user, loading: authLoading } = useAuth()

  // load + live-update call
  useEffect(() => {
    if (!id) return
    const ref = doc(db, "calls", id)
    setLoading(true)
    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        setCall(null)
      } else {
        const data = snap.data() as any
        setCall({ id: snap.id, ...data } as CallDoc)
      }
      setLoading(false)
    })
    return () => unsub()
  }, [id])

  const isParty = useMemo(() => {
    if (!user || !call) return false
    return user.uid === call.buyerId || user.uid === call.sellerId
  }, [user, call])

  const isSeller = useMemo(() => {
    if (!user || !call) return false
    return user.uid === call.sellerId
  }, [user, call])

  const start = call?.slot?.startISO ? new Date(call.slot.startISO) : null
  const end   = call?.slot?.endISO ? new Date(call.slot.endISO) : null

  const handleGenerateLink = async () => {
    if (!call || !isSeller) return
    try {
      setGenerating(true)
      // 1) ask server to create room (Daily.co by default)
      const res = await fetch("/api/calls/create-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // you can pass optional metadata if you want
          ttlMinutes: 180,
        }),
      })
      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || "Failed to create room")
      }
      const { url, provider } = await res.json() as { url: string; provider: "daily" }

      // 2) store the url on the call doc (allowed by your rules; identities are immutable)
      const ref = doc(db, "calls", call.id)
      await updateDoc(ref, {
        meetingUrl: url,
        provider,
        status: call.status === "requested" ? "confirmed" : call.status,
      })

      toast({ title: "Call link created", description: "Share the link with the buyer or just click Join." })
    } catch (e: any) {
      toast({ title: "Couldn’t generate link", description: e?.message ?? "Please try again.", variant: "destructive" })
    } finally {
      setGenerating(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin opacity-70" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-xl mx-auto">
          <CardHeader><CardTitle>Sign in required</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p>You need to be logged in to view this call.</p>
            <Button asChild><Link href="/auth/login?next=/browse">Go to Login</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!call) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-xl mx-auto">
          <CardHeader><CardTitle>Call not found</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p>This call doesn’t exist or you don’t have access.</p>
            <Button asChild variant="outline"><Link href="/browse">Back to Browse</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!isParty) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-xl mx-auto">
          <CardHeader><CardTitle>Access denied</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p>You are not a participant in this call.</p>
            <Button asChild variant="outline"><Link href="/browse">Back to Browse</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Call Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <ShieldCheck className="h-4 w-4" />
            <AlertDescription>
              Thanks! Your call request has been recorded. {isSeller ? "As the seller, you can generate the call link below." : "The seller will confirm the link soon."}
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Status</p>
              <p className="font-medium capitalize">{call.status}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Timezone</p>
              <p className="font-medium">{call.slot.timezone}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Starts</p>
              <p className="font-medium">{start ? start.toLocaleString() : "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Ends</p>
              <p className="font-medium">{end ? end.toLocaleString() : "—"}</p>
            </div>
          </div>

          {call.meetingUrl ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Call link is ready:</p>
              <Button asChild className="w-full">
                <a href={call.meetingUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" /> Join Call
                </a>
              </Button>
              <div className="flex items-center gap-2 text-sm break-all">
                <LinkIcon className="h-4 w-4" />
                <a className="underline hover:no-underline" href={call.meetingUrl} target="_blank" rel="noopener noreferrer">
                  {call.meetingUrl}
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {isSeller ? "Generate a white-label call link for this meeting." : "Waiting for the seller to generate a call link."}
              </p>
              {isSeller && (
                <Button onClick={handleGenerateLink} disabled={generating} className="w-full">
                  {generating ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating…</>) : "Generate call link"}
                </Button>
              )}
            </div>
          )}

          <div className="pt-2">
            <Button asChild variant="outline" className="w-full">
              <Link href={`/listing/${call.listingId}`}>Back to Listing</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
