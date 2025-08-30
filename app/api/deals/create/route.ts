export const runtime = "nodejs"

import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"
import { getAuth } from "firebase-admin/auth"
import { FieldValue } from "firebase-admin/firestore"

export async function POST(req: NextRequest) {
  try {
    const authz = req.headers.get("authorization") || ""
    const idToken = authz.startsWith("Bearer ") ? authz.slice(7) : ""
    if (!idToken) return NextResponse.json({ error: "missing token" }, { status: 401 })
    const decoded = await getAuth().verifyIdToken(idToken)
    const uid = decoded.uid

    const { listingId, sellerId, offerPrice, currency = "USD", contingencies = "", closingDateTarget = null } =
      await req.json()

    if (!listingId || !sellerId || typeof offerPrice !== "number") {
      return NextResponse.json({ error: "invalid payload" }, { status: 400 })
    }

    const dealRef = await db.collection("deals").add({
      listingId,
      sellerId,
      buyerId: uid,
      createdBy: uid,
      staffIds: [],
      offerPrice,
      currency,
      contingencies,
      closingDateTarget,
      status: "proposed",
      ndaRequired: true,
      ndaAcceptedBuyer: false,
      ndaAcceptedSeller: false,
      escrowId: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      lastActorId: uid,
      schemaVersion: 1,
    })

    await dealRef.collection("timeline").add({
      ts: FieldValue.serverTimestamp(),
      actorId: uid,
      type: "offer.created",
      data: { offerPrice, currency },
    })

    return NextResponse.json({ ok: true, dealId: dealRef.id })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "server error" }, { status: 500 })
  }
}
