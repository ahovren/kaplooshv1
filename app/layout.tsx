// app/layout.tsx
import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/lib/auth"
import Script from "next/script"
import Analytics from "@/components/Analytics"
import { headers } from "next/headers"

export const metadata: Metadata = {
  title: "Kaploosh - Buy & Sell Online Businesses",
  description:
    "The premier marketplace for buying and selling profitable online businesses. Discover verified listings, secure transactions, and expert valuations.",
  generator: "Kaploosh",
  keywords:
    "online business, marketplace, buy business, sell business, website valuation, digital assets",
  authors: [{ name: "Kaploosh" }],
  icons: { icon: "/favicon.png", shortcut: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    title: "Kaploosh - Buy & Sell Online Businesses",
    description:
      "The premier marketplace for buying and selling profitable online businesses at an affordable price.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaploosh - Buy & Sell Online Businesses",
    description:
      "The premier marketplace for buying and selling profitable online businesses.",
  },
  // 🔒 a11y / UX polish
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { color: "#ffffff" },
  ],
  other: { "color-scheme": "light dark" },
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

// 👇 async layout so we can await headers()
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const isProd = process.env.NODE_ENV === "production"
  const nonce = (await headers()).get("x-nonce") ?? undefined

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans antialiased" suppressHydrationWarning>
        <AuthProvider>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>

          {/* main content anchor for skip links */}
          <main id="content" className="flex-1">
            {children}
          </main>
          <Footer />
          <Toaster />
        </AuthProvider>

        {isProd && GA_ID ? (
          <>
            <Script
              nonce={nonce}
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" nonce={nonce} strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){ dataLayer.push(arguments); }
                gtag('js', new Date());
                // page_view sent manually from Analytics.tsx
                gtag('config', '${GA_ID}', { send_page_view: false, anonymize_ip: true });
              `}
            </Script>

            <Suspense fallback={null}>
              <Analytics />
            </Suspense>
          </>
        ) : null}
      </body>
    </html>
  )
}
