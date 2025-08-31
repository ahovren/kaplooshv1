"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Stable query string for deps
  const search = useMemo(() => searchParams?.toString() ?? "", [searchParams]);
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!GA_ID || !window.gtag) return;

    const page_location = window.location.href;
    const page_path = search ? `${pathname}?${search}` : pathname;
    const page_title = document.title || "Kaploosh";

    window.gtag("event", "page_view", {
      page_title,
      page_location,
      page_path,
      send_to: GA_ID,
    });
  }, [GA_ID, pathname, search]);

  return null;
}
