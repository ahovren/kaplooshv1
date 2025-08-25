"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DollarSign, Eye, MessageSquare, Plus, Settings, BarChart3, ShoppingCart, FileText } from "lucide-react"
import Link from "next/link"
import { mockListings, mockUsers, mockConversations } from "@/lib/mock-data"
import { formatCurrency, formatNumber, formatDate } from "@/lib/utils"

export default function DashboardPage() {
  const [user, setUser] = useState(null)
  const [userListings, setUserListings] = useState([])
  const [userConversations, setUserConversations] = useState([])
  const [stats, setStats] = useState({
    totalListings: 0,
    totalViews: 0,
    totalRevenue: 0,
    activeConversations: 0,
  })

  // Mock current user - in real app this would come from auth context
  const currentUserId = "user-1"
  const currentUser = mockUsers.find((u) => u.uid === currentUserId)

  useEffect(() => {
    if (currentUser) {
      setUser(currentUser)

      // Get user's listings if they're a seller
      if (currentUser.role === "seller") {
        const listings = mockListings.filter((l) => l.ownerId === currentUserId)
        setUserListings(listings)

        // Calculate stats
        const totalViews = listings.reduce((sum, listing) => sum + (listing.traffic || 0), 0)
        const totalRevenue = listings.reduce((sum, listing) => sum + listing.askingPrice, 0)

        setStats({
          totalListings: listings.length,
          totalViews: totalViews,
          totalRevenue: totalRevenue,
          activeConversations: mockConversations.length,
        })
      }

      // Get user's conversations
      const conversations = mockConversations.filter((c) => c.participants.some((p) => p.id === currentUserId))
      setUserConversations(conversations)
    }
  }, [currentUserId])

  if (!user) {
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

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.displayName}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline">
            <Link href="/account">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </Button>
          {user.role === "seller" && (
            <Button asChild>
              <Link href="/sell/create">
                <Plus className="mr-2 h-4 w-4" />
                New Listing
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      {user.role === "seller" && (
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

      {/* Main Content Tabs */}
      <Tabs defaultValue={user.role === "seller" ? "listings" : "purchases"} className="space-y-6">
        <TabsList>
          {user.role === "seller" && <TabsTrigger value="listings">My Listings</TabsTrigger>}
          <TabsTrigger value="purchases">Purchases</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* My Listings Tab */}
        {user.role === "seller" && (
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
              {userListings.length === 0 ? (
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
                userListings.map((listing) => (
                  <Card key={listing.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold">{listing.title}</h3>
                            <Badge variant={listing.status === "live" ? "default" : "secondary"}>
                              {listing.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{listing.summary}</p>

                          <div className="grid md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Price:</span>
                              <p className="font-medium">{formatCurrency(listing.askingPrice)}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Revenue:</span>
                              <p className="font-medium">{formatCurrency(listing.revenue)}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Traffic:</span>
                              <p className="font-medium">{formatNumber(listing.traffic)}/mo</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Listed:</span>
                              <p className="font-medium">{formatDate(listing.createdAt)}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/listing/${listing.id}`}>View</Link>
                          </Button>
                          <Button variant="outline" size="sm">
                            Edit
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

        {/* Purchases Tab */}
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

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Messages</h2>
            <Button variant="outline" asChild>
              <Link href="/messages">View All</Link>
            </Button>
          </div>

          <div className="space-y-4">
            {userConversations.slice(0, 3).map((conversation) => {
              const otherParticipant = conversation.participants.find((p) => p.id !== currentUserId)
              return (
                <Card key={conversation.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={otherParticipant?.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{otherParticipant?.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium">{otherParticipant?.name}</h4>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(new Date(conversation.updatedAt))}
                          </span>
                        </div>
                        {conversation.listing && (
                          <p className="text-sm text-blue-600 mb-1">Re: {conversation.listing.title}</p>
                        )}
                        <p className="text-sm text-muted-foreground">{conversation.lastMessage?.content}</p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/messages/${conversation.id}`}>Reply</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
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
