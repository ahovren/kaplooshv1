// lib/dealsClient.ts
"use client"
import { getFirebase } from "@/lib/firebase"

export async function createDealClient(payload: {
  listingId: string
  sellerId: string
  offerPrice: number
  currency?: "USD"
  contingencies?: string
  closingDateTarget?: string | null
}) {
  const { auth } = getFirebase()
  const token = await auth.currentUser?.getIdToken(true)
  if (!token) throw new Error("Not authenticated")
  const res = await fetch("/api/deals/create", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || "Failed to create deal")
  return json.dealId as string
}

export async function updateDealStatusClient(dealId: string, nextStatus: string) {
  const { auth } = getFirebase()
  const token = await auth.currentUser?.getIdToken(true)
  if (!token) throw new Error("Not authenticated")
  const res = await fetch("/api/deals/update-status", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ dealId, nextStatus }),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || "Failed to update deal")
  return true
}
