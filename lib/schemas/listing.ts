// lib/schemas/listing.ts
import { z } from "zod"

/**
 * UI-facing enums (match the <Select> options in the wizard)
 */
export const uiCategory = z.enum([
  "saas",
  "ecommerce",
  "content",
  "newsletter",
  "marketplace",
  "mobile-app",
  "affiliate",
  "dropshipping",
  "other",
])

export const uiMonetization = z.enum([
  "subscription",
  "one-time",
  "advertising",
  "affiliate",
  "ecommerce",
  "freemium",
  "marketplace",
  "other",
])

const tzEnum = z.enum(["EST", "CST", "MST", "PST", "UTC"])

/**
 * Wizard schema used by app/sell/create/page.tsx
 * - Uses z.coerce.number() so text inputs (with commas/spaces) pass validation
 * - Lets domain be "" in the UI and converts it to undefined
 */
export const createListingSchema = z.object({
  // Step 1
  title: z.string().min(3, "Please add a longer title"),
  summary: z.string().min(50, "Please write at least 50 characters"),
  category: uiCategory,
  monetization: uiMonetization,

  // Step 2 (coerced numbers)
  askingPrice: z.coerce.number().nonnegative("Must be ≥ 0"),
  revenue:     z.coerce.number().nonnegative("Must be ≥ 0"),
  profit:      z.coerce.number().nonnegative("Must be ≥ 0"),
  trailing12:  z.coerce.number().nonnegative("Must be ≥ 0"),
  traffic:     z.coerce.number().nonnegative("Must be ≥ 0"),

  // Step 3
  techStack: z.array(z.string()).default([]),
  assets:    z.array(z.string()).default([]),

  // Step 4
  availableCallTimes: z.array(z.object({
    day: z.string().min(1),
    time: z.string().min(1),
    timezone: tzEnum,
  })).default([]),

  // Step 5
  ndaRequired: z.boolean().default(true),
  sensitive: z.object({
    domain: z.string().url().or(z.literal("")).optional()
      .transform(v => (v ? v : undefined)),
    repoUrls: z.array(z.string().url()).default([]),
    analyticsLinks: z.array(z.string().url()).default([]),
    docs: z.array(z.string()).default([]),
  }).default({
    domain: undefined,
    repoUrls: [],
    analyticsLinks: [],
    docs: [],
  }),
})

export type CreateListing = z.infer<typeof createListingSchema>

/* ------------------------------------------------------------------ */
/* (Optional) Keep legacy/server-side shapes to avoid breaking imports */
/* ------------------------------------------------------------------ */

/**
 * Your original server-side schema (kept for compatibility).
 * Note: Its enums differ from the UI; don’t use this for the wizard.
 */
export const listingSchema = z.object({
  ownerId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(10),
  askingPrice: z.number().nonnegative(),
  // legacy server categories:
  category: z.enum(["saas", "content", "ecom", "services", "other"]),
  monetizationModel: z.string().min(2),
  status: z.enum(["draft","active","pending","sold","archived"]).default("draft"),
  revenue: z.number().nonnegative(),
  profit: z.number().nonnegative(),
  trailing12: z.number().nonnegative(),
  traffic: z.number().nonnegative(),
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
  grantedTo: z.array(z.string()).default([]),
})
export type ListingSensitiveInput = z.infer<typeof listingSensitiveSchema>
