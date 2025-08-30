// Core data models for Kaploosh
export type UserRole = "buyer" | "seller" | "admin"

export interface User {
  uid: string                 // canonical identifier
  email: string
  name: string                // human display name
  avatar?: string | null
  role: UserRole
  createdAt: Date             // keep as Date in-memory
  emailVerified: boolean
  profile: UserProfile
  // optional app flags
  partnerOfferSeen?: boolean
}

export interface UserProfile {
  bio: string
  location: string
  website: string
  linkedin: string
  twitter: string
}

export type ListingStatus = "live" | "pending" | "sold" | "paused"

export interface Listing {
  id: string
  ownerId: string
  title: string
  summary: string
  category: string
  monetization: string
  status: ListingStatus
  askingPrice: number
  revenue: number
  profit: number
  trailing12: number
  traffic: number
  techStack: string[]
  assets: string[]
  createdAt: Date
  updatedAt: Date
  ndaRequired: boolean
  sensitive?: {
    repoUrls: string[]
    domain: string
    analyticsLinks: string[]
    docs: string[]
  }
}

export interface NDA {
  id: string
  listingId: string
  userId: string
  signedAt: Date
  ipHash: string
  termsVersion: string
}

export interface Offer {
  id: string
  listingId: string
  buyerId: string
  amount: number
  equityOption?: number
  message: string
  status: "open" | "accepted" | "declined" | "withdrawn"
  createdAt: Date
}

export interface Transaction {
  id: string
  listingId: string
  buyerId: string
  sellerId: string
  method: "escrow" | "wire" | "card"
  status: "initiated" | "funded" | "in_transfer" | "closed" | "disputed" | "refunded"
  totals: {
    amount: number
    fees: number
    total: number
  }
  timeline: Array<{
    status: string
    timestamp: Date
    note?: string
  }>
  receipts: string[]
}

export interface Message {
  id: string
  threadId: string
  fromUserId: string
  toUserId: string
  listingId?: string
  body: string
  attachments: string[]
  createdAt: Date
  readBy: string[]
}

export interface Valuation {
  id: string
  userId: string
  inputs: {
    revenue: number
    profit: number
    growth: number
    churn: number
    channelMix: Record<string, number>
    age: number
    niche: string
    tech: string[]
  }
  output: {
    rangeMin: number
    rangeMax: number
    commentary: string
  }
  createdAt: Date
}

export interface PartnerOffer {
  id: string
  name: string
  logo: string
  url: string
  description: string
  terms: string
  tag: string
  isActive: boolean
}
