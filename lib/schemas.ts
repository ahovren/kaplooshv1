import { z } from "zod"

// User schemas
export const userSchema = z.object({
  uid: z.string(),
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  emailVerified: z.boolean(),
  role: z.enum(["buyer", "seller", "admin"]),
  photoURL: z.string().url().optional(),
  createdAt: z.date(),
  partnerOfferSeen: z.boolean().default(false),
})

export const createUserSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
  role: z.enum(["buyer", "seller"]).default("buyer"),
})

// Call time schema for scheduling functionality
export const callTimeSchema = z.object({
  day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
  time: z.string().min(1, "Time is required"),
  timezone: z.enum(["EST", "CST", "MST", "PST", "UTC"]).default("EST"),
})

// Listing schemas
export const listingSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string().min(10, "Title must be at least 10 characters"),
  summary: z.string().min(50, "Summary must be at least 50 characters"),
  category: z.enum([
    "ecommerce",
    "saas",
    "content",
    "marketplace",
    "mobile-app",
    "newsletter",
    "affiliate",
    "dropshipping",
    "other",
  ]),
  monetization: z.enum([
    "subscription",
    "one-time",
    "advertising",
    "affiliate",
    "ecommerce",
    "freemium",
    "marketplace",
    "other",
  ]),
  askingPrice: z.number().min(1000, "Asking price must be at least $1,000"),
  revenue: z.number().min(0, "Revenue must be positive"),
  profit: z.number().min(0, "Profit must be positive"),
  trailing12: z.number().min(0, "Trailing 12 months revenue must be positive"),
  traffic: z.number().min(0, "Traffic must be positive"),
  techStack: z.array(z.string()).min(1, "At least one technology must be specified"),
  assets: z.array(z.string()),
  status: z.enum(["draft", "pending", "live", "under_offer", "sold"]),
  createdAt: z.date(),
  updatedAt: z.date(),
  ndaRequired: z.boolean().default(true),
  availableCallTimes: z.array(callTimeSchema).default([]),
  sensitive: z
    .object({
      repoUrls: z.array(z.string().url()),
      domain: z.string().url(),
      analyticsLinks: z.array(z.string().url()),
      docs: z.array(z.string()),
    })
    .optional(),
})

export const createListingSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  summary: z.string().min(50, "Summary must be at least 50 characters"),
  category: z.enum([
    "ecommerce",
    "saas",
    "content",
    "marketplace",
    "mobile-app",
    "newsletter",
    "affiliate",
    "dropshipping",
    "other",
  ]),
  monetization: z.enum([
    "subscription",
    "one-time",
    "advertising",
    "affiliate",
    "ecommerce",
    "freemium",
    "marketplace",
    "other",
  ]),
  askingPrice: z.number().min(1000, "Asking price must be at least $1,000"),
  revenue: z.number().min(0, "Revenue must be positive"),
  profit: z.number().min(0, "Profit must be positive"),
  trailing12: z.number().min(0, "Trailing 12 months revenue must be positive"),
  traffic: z.number().min(0, "Traffic must be positive"),
  techStack: z.array(z.string()).min(1, "At least one technology must be specified"),
  ndaRequired: z.boolean().default(true),
  availableCallTimes: z.array(callTimeSchema).default([]),
  sensitive: z
    .object({
      repoUrls: z.array(z.string().url()),
      domain: z.string().url(),
      analyticsLinks: z.array(z.string().url()),
      docs: z.array(z.string()),
    })
    .optional(),
})

// NDA schemas
export const ndaSchema = z.object({
  id: z.string(),
  listingId: z.string(),
  userId: z.string(),
  signedAt: z.date(),
  ipHash: z.string(),
  termsVersion: z.string(),
})

export const signNdaSchema = z.object({
  listingId: z.string(),
  acceptTerms: z.boolean().refine((val) => val === true, "You must accept the NDA terms"),
})

// Offer schemas
export const offerSchema = z.object({
  id: z.string(),
  listingId: z.string(),
  buyerId: z.string(),
  amount: z.number().min(1000, "Offer must be at least $1,000"),
  equityOption: z.number().min(0).max(100).optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
  status: z.enum(["open", "accepted", "declined", "withdrawn"]),
  createdAt: z.date(),
})

export const createOfferSchema = z.object({
  listingId: z.string(),
  amount: z.number().min(1000, "Offer must be at least $1,000"),
  equityOption: z.number().min(0).max(100).optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
})

// Transaction schemas
export const transactionSchema = z.object({
  id: z.string(),
  listingId: z.string(),
  buyerId: z.string(),
  sellerId: z.string(),
  method: z.enum(["escrow", "wire", "card"]),
  status: z.enum(["initiated", "funded", "in_transfer", "closed", "disputed", "refunded"]),
  totals: z.object({
    amount: z.number(),
    fees: z.number(),
    total: z.number(),
  }),
  timeline: z.array(
    z.object({
      status: z.string(),
      timestamp: z.date(),
      note: z.string().optional(),
    }),
  ),
  receipts: z.array(z.string()),
})

export const initiateTransactionSchema = z.object({
  listingId: z.string(),
  method: z.enum(["escrow", "wire", "card"]),
})

// Message schemas
export const messageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  fromUserId: z.string(),
  toUserId: z.string(),
  listingId: z.string().optional(),
  body: z.string().min(1, "Message cannot be empty"),
  attachments: z.array(z.string()),
  createdAt: z.date(),
  readBy: z.array(z.string()),
})

export const sendMessageSchema = z.object({
  threadId: z.string(),
  toUserId: z.string(),
  listingId: z.string().optional(),
  body: z.string().min(1, "Message cannot be empty"),
  attachments: z.array(z.string()).default([]),
})

// Valuation schemas
export const valuationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  inputs: z.object({
    revenue: z.number().min(0, "Revenue must be positive"),
    profit: z.number().min(0, "Profit must be positive"),
    growth: z.number().min(-100).max(1000),
    churn: z.number().min(0).max(100),
    channelMix: z.record(z.string(), z.number()),
    age: z.number().min(0, "Age must be positive"),
    niche: z.string().min(1, "Niche is required"),
    tech: z.array(z.string()),
  }),
  output: z.object({
    rangeMin: z.number(),
    rangeMax: z.number(),
    commentary: z.string(),
  }),
  createdAt: z.date(),
})

export const createValuationSchema = z.object({
  revenue: z.number().min(0, "Revenue must be positive"),
  profit: z.number().min(0, "Profit must be positive"),
  growth: z.number().min(-100).max(1000),
  churn: z.number().min(0).max(100),
  channelMix: z.record(z.string(), z.number()),
  age: z.number().min(0, "Age must be positive"),
  niche: z.string().min(1, "Niche is required"),
  tech: z.array(z.string()),
})

// Partner offer schemas
export const partnerOfferSchema = z.object({
  id: z.string(),
  name: z.string(),
  logo: z.string().url(),
  url: z.string().url(),
  description: z.string(),
  terms: z.string(),
  tag: z.string(),
  isActive: z.boolean(),
})

// Search and filter schemas
export const listingFiltersSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
  revenueMin: z.number().min(0).optional(),
  revenueMax: z.number().min(0).optional(),
  profitMin: z.number().min(0).optional(),
  profitMax: z.number().min(0).optional(),
  status: z.enum(["live", "under_offer", "sold"]).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(20),
})

// Appointment schema for scheduled calls
export const appointmentSchema = z.object({
  id: z.string(),
  listingId: z.string(),
  buyerId: z.string(),
  sellerId: z.string(),
  scheduledDate: z.string(), // ISO date string
  scheduledTime: z.string(), // e.g., "10:00 AM"
  timezone: z.string(),
  status: z.enum(["scheduled", "completed", "cancelled", "rescheduled"]),
  meetingLink: z.string().url().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
})

export const scheduleAppointmentSchema = z.object({
  listingId: z.string(),
  scheduledDate: z.string(),
  scheduledTime: z.string(),
  timezone: z.string(),
  notes: z.string().optional(),
})

// Export type inference
export type User = z.infer<typeof userSchema>
export type CreateUser = z.infer<typeof createUserSchema>
export type CallTime = z.infer<typeof callTimeSchema>
export type Listing = z.infer<typeof listingSchema>
export type CreateListing = z.infer<typeof createListingSchema>
export type NDA = z.infer<typeof ndaSchema>
export type SignNDA = z.infer<typeof signNdaSchema>
export type Offer = z.infer<typeof offerSchema>
export type CreateOffer = z.infer<typeof createOfferSchema>
export type Transaction = z.infer<typeof transactionSchema>
export type InitiateTransaction = z.infer<typeof initiateTransactionSchema>
export type Message = z.infer<typeof messageSchema>
export type SendMessage = z.infer<typeof sendMessageSchema>
export type Valuation = z.infer<typeof valuationSchema>
export type CreateValuation = z.infer<typeof createValuationSchema>
export type PartnerOffer = z.infer<typeof partnerOfferSchema>
export type ListingFilters = z.infer<typeof listingFiltersSchema>
export type Appointment = z.infer<typeof appointmentSchema>
export type ScheduleAppointment = z.infer<typeof scheduleAppointmentSchema>
