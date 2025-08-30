import type { Metadata } from "next"
import BrowseClient from "./BrowseClient"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kaploosh.com"
const pathname = "/browse"
const canonical = `${siteUrl}${pathname}`

export const metadata: Metadata = {
  title: "Browse Online Businesses for Sale | Kaploosh",
  description:
    "Explore vetted online businesses for sale: SaaS, e-commerce, newsletters, content sites, marketplaces, and more. Filter by price, revenue, and monetization.",
  alternates: { canonical },
  openGraph: {
    title: "Browse Online Businesses for Sale | Kaploosh",
    description:
      "Discover profitable online businesses ready for acquisition. Search by category, revenue, tech stack and more.",
    url: canonical,
    siteName: "Kaploosh",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse Online Businesses for Sale | Kaploosh",
    description:
      "Discover profitable online businesses ready for acquisition. Search by category, revenue, tech stack and more.",
  },
  robots: {
    index: true,
    follow: true,
    // keep filters crawlable but avoid junk params if you later add query params:
    // googleBot: { index: true, follow: true, maxImagePreview: "large" }
  },
}

export default function Page() {
  // JSON-LD: WebSite + potentialAction (site search)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Browse Online Businesses",
    description:
      "Explore vetted online businesses for sale across SaaS, e-commerce, content and more.",
    url: canonical,
    isPartOf: {
      "@type": "WebSite",
      name: "Kaploosh",
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}${pathname}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD needs raw string
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BrowseClient />
    </>
  )
}
