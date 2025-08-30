// lib/schemas/index.ts
import { z } from "zod"

export const createListingSchema = z.object({
  // Step 1
  title: z.string().min(3, "Title is required"),
  summary: z.string().min(50, "Summary must be at least 50 characters"),
  category: z.enum([
    "saas","ecommerce","content","newsletter","marketplace","mobile-app","affiliate","dropshipping","other"
  ], { required_error: "Category is required" }),
  monetization: z.enum([
    "subscription","one-time","advertising","affiliate","ecommerce","freemium","marketplace","other"
  ], { required_error: "Monetization is required" }),

  // Step 2
  askingPrice: z.number().nonnegative(),
  revenue: z.number().nonnegative(),
  profit: z.number().nonnegative(),
  trailing12: z.number().nonnegative(),
  traffic: z.number().nonnegative(),

  // Step 3
  techStack: z.array(z.string()).default([]),
  assets: z.array(z.string()).default([]),

  // Step 4
  availableCallTimes: z.array(z.object({
    day: z.string(),
    time: z.string(),
    timezone: z.string(),
  })).default([]),

  // Step 5
  ndaRequired: z.boolean().default(true),
  sensitive: z.object({
    domain: z.string().optional().nullable(),
    repoUrls: z.array(z.string()).default([]),
    analyticsLinks: z.array(z.string()).default([]),
    docs: z.array(z.string()).default([]),
  }).default({}),
})

export type CreateListing = z.infer<typeof createListingSchema>
