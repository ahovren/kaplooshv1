// lib/ga.ts
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID

type GAEvent = {
  action: string
  category?: string
  label?: string
  value?: number
  [key: string]: any
}

export function gaEvent({ action, ...params }: GAEvent) {
  if (typeof window === "undefined") return
  // @ts-ignore
  window.gtag?.("event", action, params)
}
