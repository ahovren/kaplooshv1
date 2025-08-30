// lib/db.ts
import {
  collection,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  onSnapshot,
} from "firebase/firestore"
import { getFirebase } from "./firebase"
import type { Listing, User, NDA } from "./types"

const { db } = getFirebase()

// ---- Collections
const usersCol = collection(db, "users")
const listingsCol = collection(db, "listings")
const ndasCol = collection(db, "ndas")

// ───────────────────────────────────────────────────────────────────────────────
// Listings
// ───────────────────────────────────────────────────────────────────────────────

export async function getListingById(listingId: string): Promise<Listing | null> {
  const snap = await getDoc(doc(listingsCol, listingId))
  if (!snap.exists()) return null
  return { id: snap.id, ...(snap.data() as Omit<Listing, "id">) }
}

export function subscribeListing(
  listingId: string,
  cb: (l: Listing | null) => void,
) {
  return onSnapshot(doc(listingsCol, listingId), (snap) => {
    cb(snap.exists() ? ({ id: snap.id, ...(snap.data() as Omit<Listing, "id">) }) : null)
  })
}

export async function createListing(
  input: Omit<Listing, "id" | "createdAt" | "updatedAt">,
) {
  // auto-id
  const ref = doc(listingsCol)
  await setDoc(ref, {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

// ───────────────────────────────────────────────────────────────────────────────
// Users
// ───────────────────────────────────────────────────────────────────────────────

export async function getUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(usersCol, uid))
  if (!snap.exists()) return null
  return { uid: snap.id, ...(snap.data() as Omit<User, "uid">) }
}

export async function upsertUserProfile(uid: string, data: Partial<User>) {
  await setDoc(
    doc(usersCol, uid),
    {
      uid,
      displayName: data.displayName ?? "",
      email: data.email ?? "",
      emailVerified: data.emailVerified ?? false,
      role: data.role ?? "buyer", // default fits your union: "buyer" | "seller" | "admin"
      photoURL: data.photoURL ?? undefined,
      partnerOfferSeen: data.partnerOfferSeen ?? false,
      updatedAt: serverTimestamp(),
      // createdAt on first write; harmless to overwrite with serverTimestamp on merge
      createdAt: serverTimestamp(),
    },
    { merge: true },
  )
}

// ───────────────────────────────────────────────────────────────────────────────
// NDAs
// ───────────────────────────────────────────────────────────────────────────────

/**
 * Persist an NDA record shaped like your types.ts `NDA`.
 * Store under document id `${userId}_${listingId}` for easy existence checks.
 */
export async function signNDA(
  userId: string,
  listingId: string,
  data: { termsVersion: string; ipHash?: string },
) {
  const id = `${userId}_${listingId}`
  const payload: Omit<NDA, "id" | "signedAt"> & { signedAt: any } = {
    listingId,
    userId,
    ipHash: data.ipHash ?? "",
    termsVersion: data.termsVersion,
    signedAt: serverTimestamp(),
  }
  await setDoc(doc(ndasCol, id), payload)
}

export async function hasSignedNDA(userId: string, listingId: string): Promise<boolean> {
  const id = `${userId}_${listingId}`
  const snap = await getDoc(doc(ndasCol, id))
  return snap.exists()
}
