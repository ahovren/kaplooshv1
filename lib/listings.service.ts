// lib/listings.service.ts
import { db, auth } from "@/lib/firebase/client"
import { normalizeDates } from "@/lib/firestore-adapters"
import type { Listing, NDA, User } from "@/lib/types"
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  updateDoc,
  where,
  getDocs,
  serverTimestamp,
  DocumentData,
  setDoc,
} from "firebase/firestore"

// ---------- USERS ----------
export async function getUserProfile(uid: string): Promise<User | null> {
  const ref = doc(db, "users", uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  const raw = { id: snap.id, ...(snap.data() as DocumentData) }
  // Cast via unknown so TS doesn't complain about partial overlap
  return normalizeDates(raw) as unknown as User
}

// Optional helper to upsert user after auth
export async function upsertUserProfileFromAuth() {
  const u = auth.currentUser
  if (!u) return null
  const ref = doc(db, "users", u.uid)
  const base = {
    uid: u.uid,
    displayName: u.displayName || u.email || "New User",
    email: u.email || "",
    emailVerified: !!u.emailVerified,
    role: "buyer" as const,
    photoURL: (u as any).photoURL || null,
    partnerOfferSeen: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  const snap = await getDoc(ref)
  if (snap.exists()) {
    await updateDoc(ref, base)
  } else {
    await setDoc(ref, base)
  }
  return u.uid
}

// ---------- LISTINGS ----------
export function subscribeListing(listingId: string, cb: (l: Listing | null) => void) {
  const ref = doc(db, "listings", listingId)
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) return cb(null)
    const data = snap.data() as DocumentData
    cb(normalizeDates({ id: snap.id, ...data }) as unknown as Listing)
  })
}

export async function getListing(listingId: string): Promise<Listing | null> {
  const ref = doc(db, "listings", listingId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return normalizeDates({ id: snap.id, ...(snap.data() as DocumentData) }) as unknown as Listing
}

export type CreateListingInput = Omit<Listing, "id" | "ownerId" | "createdAt" | "updatedAt">

export async function createListing(input: CreateListingInput): Promise<string> {
  const u = auth.currentUser
  if (!u) throw new Error("Not authenticated")
  const ref = await addDoc(collection(db, "listings"), {
    ...input,
    ownerId: u.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateListing(listingId: string, patch: Partial<CreateListingInput>) {
  const ref = doc(db, "listings", listingId)
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() })
}

// ---------- DEALS ----------
export interface CreateDealInput {
  listingId: string
  sellerId: string
  offerPrice: number
  contingencies?: string
  closingDateTarget?: Date | null
}

/**
 * Creates a /deals/{dealId} row that passes your Firestore rules:
 * - buyerId is the current auth user
 * - status is "offer_made"
 * - sellerId must match the listing's owner (rules verify this)
 */
export async function createDealForListing(input: CreateDealInput): Promise<string> {
  const u = auth.currentUser
  if (!u) throw new Error("Not authenticated")

  const payload = {
    listingId: input.listingId,
    sellerId: input.sellerId,
    buyerId: u.uid,                         // caller == buyer
    offerPrice: Number(input.offerPrice),   // ensure numeric
    contingencies: input.contingencies ?? "",
    // Firestore accepts Date|null; rules do not enforce this field
    closingDateTarget: input.closingDateTarget ?? null,
    status: "offer_made",                   // required by your rules on create
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const ref = await addDoc(collection(db, "deals"), payload)
  return ref.id
}


// ---------- NDA ----------
export interface SignNDAParams {
  listingId: string
  termsVersion: string
  ip?: string
}

export async function hasSignedNDA(userId: string, listingId: string): Promise<boolean> {
  const q = query(
    collection(db, "ndas"),
    where("userId", "==", userId),
    where("listingId", "==", listingId)
  )
  const snap = await getDocs(q)
  return !snap.empty
}

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text)
  const buf = await crypto.subtle.digest("SHA-256", enc)
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("")
}

export async function signNDA(params: SignNDAParams): Promise<string> {
  const u = auth.currentUser
  if (!u) throw new Error("Not authenticated")

  const ipHash = params.ip ? await sha256(params.ip) : "no-ip"
  const payload = {
    userId: u.uid,
    listingId: params.listingId,
    termsVersion: params.termsVersion,
    ipHash,
    signedAt: serverTimestamp(), // will be normalized to Date on read
  }
  const ref = await addDoc(collection(db, "ndas"), payload /* no strict type assertion here */)
  return ref.id
}
