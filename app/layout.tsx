// app/layout.tsx
import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/lib/auth"
import Script from "next/script"
import Analytics from "@/components/Analytics"

export const metadata: Metadata = {
  title: "Kaploosh - Buy & Sell Online Businesses",
  description:
    "The premier marketplace for buying and selling profitable online businesses. Discover verified listings, secure transactions, and expert valuations.",
  generator: "Kaploosh",
  keywords:
    "online business, marketplace, buy business, sell business, website valuation, digital assets",
  authors: [{ name: "Kaploosh" }],
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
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
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isProd = process.env.NODE_ENV === "production"

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col font-sans antialiased"
      >
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </AuthProvider>

        {/* Google Analytics (client-only) */}
        {isProd && GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { send_page_view: false });
              `}
            </Script>
            <Analytics />
          </>
        ) : null}
      </body>
    </html>
  )
}
