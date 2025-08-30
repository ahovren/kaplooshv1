// lib/deals.client.ts
"use client"

import { auth, db } from "@/lib/firebase/client"
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore"

/**
 * Creates a /deals/{dealId} document that passes your Firestore security rules:
 *  - buyerId is the current user
 *  - sellerId must match the listing owner (rules verify against /listings/{id})
 *  - status MUST be "offer_made"
 *  - offerPrice must be a positive number
 * Also creates the first timeline event under /deals/{id}/timeline/{eventId}
 */
export async function createDealForListing(opts: {
  listingId: string
  sellerId: string
  offerPrice: number
  currency?: "USD"
  contingencies?: string
  closingDateTarget?: Date | null
}) {
  const u = auth.currentUser
  if (!u) throw new Error("Not authenticated")

  const {
    listingId,
    sellerId,
    offerPrice,
    currency = "USD",
    contingencies = "",
    closingDateTarget = null,
  } = opts

  const price = Number(offerPrice)
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Offer price must be a positive number")
  }

  // 1) create /deals row
  const dealRef = await addDoc(collection(db, "deals"), {
    listingId,
    sellerId,
    buyerId: u.uid,                // caller is the buyer
    createdBy: u.uid,
    staffIds: [],

    offerPrice: price,
    currency,
    contingencies,
    closingDateTarget,

    // 🔑 must be "offer_made" to satisfy your rules on create
    status: "offer_made",

    // extra convenience fields (allowed by rules since they aren't restricted)
    ndaRequired: true,
    ndaAcceptedBuyer: false,
    ndaAcceptedSeller: false,
    escrowId: null,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastActorId: u.uid,
    schemaVersion: 1,
  })

  // 2) first timeline event
  const eventId = (globalThis as any).crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
  await setDoc(doc(db, "deals", dealRef.id, "timeline", eventId), {
    ts: serverTimestamp(),
    actorId: u.uid,
    type: "offer.made",
    data: { offerPrice: price, currency },
  })

  return dealRef.id
}
