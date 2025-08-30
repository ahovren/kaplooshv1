import { z } from "zod"

export const listingSchema = z.object({
  ownerId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(10),
  askingPrice: z.number().nonnegative(),
  category: z.enum(["saas","content","ecom","services","other"]),
  monetizationModel: z.string().min(2),
  status: z.enum(["draft","active","pending","sold","archived"]).default("draft"),
  revenue: z.number().nonnegative(),          // monthly USD
  profit: z.number().nonnegative(),           // monthly USD
  trailing12: z.number().nonnegative(),       // T12 revenue USD (document this)
  traffic: z.number().nonnegative(),          // monthly sessions
  techStack: z.array(z.string()).default([]),
  assets: z.array(z.string()).default([]),
  ndaRequired: z.boolean().default(false),
  ownerAvailability: z.string().min(1),
})

export type ListingInput = z.infer<typeof listingSchema>

export const listingSensitiveSchema = z.object({
  domain: z.string().url().optional().nullable(),
  repoUrls: z.array(z.string().url()).default([]),
  analyticsLinks: z.array(z.string().url()).default([]),
  docs: z.array(z.string()).default([]),
  grantedTo: z.array(z.string()).default([]),  // UIDs with NDA
})

export type ListingSensitiveInput = z.infer<typeof listingSensitiveSchema>
