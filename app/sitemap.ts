import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://kaploosh.com"
  const now = new Date().toISOString()

  return [
    { url: `${site}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site}/browse`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${site}/sell/create`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${site}/valuations`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ]
}
