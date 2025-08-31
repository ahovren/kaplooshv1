"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DollarSign, Eye, MessageSquare, Plus, Settings, BarChart3, ShoppingCart, FileText } from "lucide-react"
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils"

// 🔧 singleton instances
import { auth, db } from "@/lib/firebase"

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  Timestamp,
  where,
  type Firestore,
} from "firebase/firestore"

type DbListing = {
  id: string
  title: string
  summary?: string
  status: "live" | "draft" | string
  askingPrice: number
  revenue: number
  traffic?: number
  createdAt?: Timestamp | Date | string
  sellerUid?: string
  ownerId?: string
}

type DbConversation = {
  id: string
  participantIds: string[]
  updatedAt?: Timestamp | Date | string
  lastMessage?: { content?: string }
  listing?: { title?: string; id?: string }
}

export default function DashboardPage() {
  const [user, setUser] = useState<{ uid: string; displayName: string | null; email: string | null } | null>(null)
  const [role, setRole] = useState<"seller" | "buyer" | "admin">("buyer")
  const [listings, setListings] = useState<DbListing[]>([])
  const [conversations, setConversations] = useState<DbConversation[]>([])
  const [loading, setLoading] = useState(true)

  const stats = useMemo(() => {
    const totalListings = listings.length
    const totalViews = listings.reduce((sum, l) => sum + (Number(l.traffic) || 0), 0)
    const totalRevenue = listings.reduce((sum, l) => sum + (Number(l.askingPrice) || 0), 0)
    const activeConversations = conversations.length
    return { totalListings, totalViews, totalRevenue, activeConversations }
  }, [listings, conversations])

  useEffect(() => {
    let alive = true
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!alive) return

      if (!u) {
        setUser(null)
        setRole("buyer")
        setListings([])
        setConversations([])
        setLoading(false)
        return
      }

      setUser({ uid: u.uid, displayName: u.displayName, email: u.email })
      setLoading(true)

      try {
        // load role from profile (defaults to "buyer")
        const profileSnap = await getDoc(doc(db, "users", u.uid))
        const profileRole = (profileSnap.exists() ? (profileSnap.data() as any).role : "buyer") as
          | "buyer"
          | "seller"
          | "admin"
        if (!alive) return
        setRole(profileRole)

        await Promise.all([
          fetchListings(db, u.uid, (rows) => alive && setListings(rows)),
          fetchConversations(db, u.uid, (rows) => alive && setConversations(rows)),
        ])
      } catch (e) {
        console.warn("dashboard load error:", e)
        if (alive) {
          setListings([])
          setConversations([])
        }
      } finally {
        if (alive) setLoading(false)
      }
    })
    return () => {
      alive = false
      unsub()
    }
  }, [])

  if (!user && loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="grid md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!user && !loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">Please sign in</h1>
        <p className="text-muted-foreground mb-6">You need an account to view your dashboard.</p>
        <Button asChild>
          <Link href={`/auth/login?next=${encodeURIComponent("/dashboard")}`}>Sign in</Link>
        </Button>
      </div>
    )
  }

  // user is guaranteed here
  const effectiveRole: "seller" | "buyer" | "admin" =
    role === "admin" ? "admin" : listings.length > 0 ? "seller" : role

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user!.displayName || user!.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline">
            <Link href="/account">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </Button>
          {effectiveRole === "seller" && (
            <Button asChild>
              <Link href="/sell/create">
                <Plus className="mr-2 h-4 w-4" />
                New Listing
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      {effectiveRole === "seller" && (
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalListings}</div>
              <p className="text-xs text-muted-foreground">Active business listings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Combined asking price</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(stats.totalViews)}</div>
              <p className="text-xs text-muted-foreground">Monthly traffic across listings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeConversations}</div>
              <p className="text-xs text-muted-foreground">Ongoing conversations</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue={effectiveRole === "seller" ? "listings" : "purchases"} className="space-y-6">
        <TabsList>
          {effectiveRole === "seller" && <TabsTrigger value="listings">My Listings</TabsTrigger>}
          <TabsTrigger value="purchases">Purchases</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Listings */}
        {effectiveRole === "seller" && (
          <TabsContent value="listings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">My Listings</h2>
              <Button asChild>
                <Link href="/sell/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Listing
                </Link>
              </Button>
            </div>

            <div className="grid gap-6">
              {listings.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center">
                    <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium mb-2">No listings yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first business listing to get started.</p>
                    <Button asChild>
                      <Link href="/sell/create">Create Listing</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                listings.map((l) => (
                  <Card key={l.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold">{l.title}</h3>
                            <Badge variant={l.status === "live" ? "default" : "secondary"}>
                              {String(l.status).replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {l.summary || "No summary provided."}
                          </p>

                          <div className="grid md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Price:</span>
                              <p className="font-medium">{formatCurrency(Number(l.askingPrice || 0))}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Revenue:</span>
                              <p className="font-medium">{formatCurrency(Number(l.revenue || 0))}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Traffic:</span>
                              <p className="font-medium">{formatNumber(Number(l.traffic || 0))}/mo</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Listed:</span>
                              <p className="font-medium">
                                {formatDate(
                                  l.createdAt instanceof Timestamp
                                    ? l.createdAt.toDate()
                                    : typeof l.createdAt === "string"
                                    ? new Date(l.createdAt)
                                    : (l.createdAt as Date) || new Date()
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/listing/${l.id}`}>View</Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/sell/edit/${l.id}`}>Edit</Link>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        )}

        {/* Purchases */}
        <TabsContent value="purchases" className="space-y-6">
          <h2 className="text-xl font-semibold">Purchase History</h2>
          <Card>
            <CardContent className="pt-6 text-center">
              <ShoppingCart className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No purchases yet</h3>
              <p className="text-muted-foreground mb-4">
                Browse our marketplace to find your next business opportunity.
              </p>
              <Button asChild>
                <Link href="/browse">Browse Listings</Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages */}
        <TabsContent value="messages" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Messages</h2>
            <Button variant="outline" asChild>
              <Link href="/messages">View All</Link>
            </Button>
          </div>

          <div className="space-y-4">
            {conversations.slice(0, 3).map((c) => {
              const updated =
                c.updatedAt instanceof Timestamp
                  ? c.updatedAt.toDate()
                  : typeof c.updatedAt === "string"
                  ? new Date(c.updatedAt)
                  : (c.updatedAt as Date) || new Date()
              return (
                <Card key={c.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={"/placeholder.svg"} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium">Conversation</h4>
                          <span className="text-xs text-muted-foreground">{formatDate(updated)}</span>
                        </div>
                        {c.listing?.title && <p className="text-sm text-blue-600 mb-1">Re: {c.listing.title}</p>}
                        <p className="text-sm text-muted-foreground">{c.lastMessage?.content || "No messages yet."}</p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/messages/${c.id}`}>Reply</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            {conversations.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No messages yet</h3>
                  <p className="text-muted-foreground">Start a conversation from any listing page.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-6">
          <h2 className="text-xl font-semibold">Analytics & Insights</h2>
          <Card>
            <CardContent className="pt-6 text-center">
              <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">Analytics Coming Soon</h3>
              <p className="text-muted-foreground">
                Detailed analytics and insights about your listings performance will be available here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

/* ---------------- helpers ---------------- */

async function fetchListings(db: Firestore, uid: string, setListings: (rows: DbListing[]) => void) {
  try {
    const ref = collection(db, "listings")
    const q1 = query(ref, where("sellerUid", "==", uid), orderBy("createdAt", "desc"), limit(200))
    const snap1 = await getDocs(q1)
    if (!snap1.empty) {
      setListings(snap1.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
      return
    }
    const q2 = query(ref, where("ownerId", "==", uid), orderBy("createdAt", "desc"), limit(200))
    const snap2 = await getDocs(q2)
    setListings(snap2.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
  } catch (e) {
    console.warn("fetchListings error:", e)
    setListings([])
  }
}

async function fetchConversations(db: Firestore, uid: string, setConversations: (rows: DbConversation[]) => void) {
  try {
    const ref = collection(db, "conversations")
    const q = query(ref, where("participantIds", "array-contains", uid), orderBy("updatedAt", "desc"), limit(20))
    const snap = await getDocs(q)
    setConversations(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })))
  } catch (e) {
    console.warn("fetchConversations error:", e)
    setConversations([])
  }
}
