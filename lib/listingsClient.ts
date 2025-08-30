// lib/listingsClient.ts
"use client"

import { getFirebase } from "@/lib/firebase"
import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore"
import { listingSchema, listingSensitiveSchema, type ListingInput, type ListingSensitiveInput } from "@/lib/schemas/listing"

export async function createListing(input: Omit<ListingInput, "ownerId">, sensitive?: ListingSensitiveInput) {
  const { auth, db } = getFirebase()
  const user = auth.currentUser
  if (!user) throw new Error("Not authenticated")

  // validate
  const clean = listingSchema.parse({ ...input, ownerId: user.uid })
  const cleanSensitive = sensitive ? listingSensitiveSchema.parse(sensitive) : null

  // write public listing
  const ref = await addDoc(collection(db, "listings"), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  // write sensitive under the same id (optional)
  if (cleanSensitive) {
    await setDoc(doc(db, "listingSensitive", ref.id), {
      ...cleanSensitive,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  return ref.id
}
