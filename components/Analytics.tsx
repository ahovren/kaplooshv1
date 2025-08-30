"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { useAuth } from "@/lib/auth"

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

function gtag(...args: any[]) {
  if (typeof window === "undefined") return
  // @ts-ignore
  if (!window.gtag) return
  // @ts-ignore
  window.gtag(...args)
}

export default function Analytics() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user, loading } = useAuth()

  // Track page views on route changes (App Router)
  useEffect(() => {
    if (!GA_ID) return
    const path = pathname + (searchParams?.size ? `?${searchParams.toString()}` : "")
    gtag("event", "page_view", {
      page_title: document.title,
      page_location: window.location.origin + path,
      page_path: path,
    })
  }, [pathname, searchParams])

  // Set GA4 user_id once we know auth status
  useEffect(() => {
    if (!GA_ID || loading) return
    if (user?.uid) {
      // GA4 user_id is set via config; it's OK to call config again.
      gtag("config", GA_ID, { user_id: user.uid })
    } else {
      // clear context by re-configuring without user_id
      gtag("config", GA_ID)
    }
  }, [user, loading])

  return null
}
