// /lib/schemas.ts
import { z } from "zod"

/** ---------- Valuation Schema ---------- */
export const createValuationSchema = z.object({
  revenue: z.coerce.number().nonnegative().default(0),
  profit: z.coerce.number().nonnegative().optional(),
  growth: z.coerce.number().default(0),
  churn: z.coerce.number().min(0).max(100).default(0),
  channelMix: z.record(z.string(), z.coerce.number().min(0).max(100)).default({}),
  age: z.coerce.number().min(0).max(100).default(0),
  niche: z.string().optional().default(""),
  tech: z.array(z.string()).default([]),
})
export type CreateValuation = z.infer<typeof createValuationSchema>

/** ---------- Listing Schema ---------- */
export const createListingSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(20, "Description is too short"),
  niche: z.string().min(2, "Choose a niche"),
  tech: z.array(z.string()).default([]),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  priceAsk: z.coerce.number().min(0).default(0),
  revenueTTM: z.coerce.number().min(0).default(0),
  profitTTM: z.coerce.number().min(0).default(0),
  contactEmail: z.string().email().optional(),
})
export type CreateListing = z.infer<typeof createListingSchema>
