// lib/calls.client.ts
"use client"

import { getFirebase } from "@/lib/firebase"
import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore"

export type CallSlot = {
  startISO: string;   // e.g. "2025-09-12T16:00:00.000Z"
  endISO: string;     // e.g. "2025-09-12T16:30:00.000Z"
  timezone: "EST" | "CST" | "MST" | "PST" | "UTC"
}

export async function createCallRequest(opts: {
  listingId: string
  sellerId: string
  note?: string
  slot: CallSlot
}) {
  const { auth, db } = getFirebase()
  const u = auth.currentUser
  if (!u) throw new Error("Not authenticated")

  const { listingId, sellerId, note = "", slot } = opts

  // 1) Create the call request
  const ref = await addDoc(collection(db, "calls"), {
    listingId,
    sellerId,
    buyerId: u.uid,
    participants: [sellerId, u.uid],
    slot,                    // { startISO, endISO, timezone }
    status: "requested",     // requested | confirmed | declined | cancelled | completed
    note,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastActorId: u.uid,
    schemaVersion: 1,
  })

  // 2) First timeline event
  await setDoc(doc(db, "calls", ref.id, "timeline", crypto.randomUUID()), {
    ts: serverTimestamp(),
    actorId: u.uid,
    type: "call.requested",
    data: { slot, note },
  })

  return ref.id
}
