import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Kaploosh - Buy & Sell Online Businesses",
  description:
    "The premier marketplace for buying and selling profitable online businesses. Discover verified listings, secure transactions, and expert valuations.",
  generator: "Kaploosh",
  keywords: "online business, marketplace, buy business, sell business, website valuation, digital assets",
  authors: [{ name: "Kaploosh" }],
  openGraph: {
    title: "Kaploosh - Buy & Sell Online Businesses",
    description: "The premier marketplace for buying and selling profitable online businesses.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaploosh - Buy & Sell Online Businesses",
    description: "The premier marketplace for buying and selling profitable online businesses.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
