import type { Metadata } from "next"
import Link from "next/link"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kaploosh.com"
const pathname = "/browse"
const canonical = `${siteUrl}${pathname}`

export const metadata: Metadata = {
  title: "Browse Coming Soon — Full Services Launch Oct 1 | Kaploosh",
  description:
    "Kaploosh full services launch is coming October 1. In the meantime, you can sell your business or get a free valuation.",
  alternates: { canonical },
  openGraph: {
    title: "Kaploosh Launches October 1",
    description:
      "We’re putting the final polish on our marketplace. Start by selling your business or getting a free valuation.",
    url: canonical,
    siteName: "Kaploosh",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaploosh Launches October 1",
    description:
      "We’re putting the final polish on our marketplace. Start by selling your business or getting a free valuation.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Browse (Coming Soon)",
    description:
      "Kaploosh full services launch is coming October 1. Start by selling your business or getting a free valuation.",
    url: canonical,
    isPartOf: {
      "@type": "WebSite",
      name: "Kaploosh",
      url: siteUrl,
      potentialAction: [
        {
          "@type": "Action",
          name: "Sell your Business",
          target: "https://kaploosh.com/sell/create",
        },
        {
          "@type": "Action",
          name: "Get a Free Valuation",
          target: `${siteUrl}/valuations`,
        },
      ],
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <div className="inline-block rounded-full border px-4 py-1 text-sm font-medium">
          Heads up
        </div>

        <h1 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl">
          Our full services launch is coming <span className="whitespace-nowrap">October 1st.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground">
          We’re putting the final polish on Kaploosh. In the meantime, kickstart your deal:
          request a free valuation or list your business.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/sell/create"
            className="inline-flex h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition hover:opacity-90"
            aria-label="Sell your Business"
          >
            Sell your Business
          </Link>

          <Link
            href="/valuations"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
            aria-label="Get a free valuation"
          >
            Get a free valuation
          </Link>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Want updates? Follow along at <span className="font-medium">kaploosh.com</span>.
        </p>
      </section>
    </>
  )
}
