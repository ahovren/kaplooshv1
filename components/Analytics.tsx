// components/Analytics.tsx
"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default function Analytics() {
  const pathname = usePathname()
  const search = useSearchParams()

  useEffect(() => {
    if (!GA_ID || typeof window === "undefined") return
    // @ts-ignore
    window.gtag?.("event", "page_view", {
      page_location: window.location.href,
      page_path: pathname,
    })
  }, [pathname, search])

  return null
}
