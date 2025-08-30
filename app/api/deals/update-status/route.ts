export const runtime = "nodejs"

import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"
import { getAuth } from "firebase-admin/auth"
import { FieldValue } from "firebase-admin/firestore"

const allowedTransitions: Record<string, string[]> = {
  proposed: ["countered", "accepted", "rejected", "withdrawn"],
  countered: ["accepted", "rejected", "withdrawn"],
  accepted: ["nda_signed", "canceled"],
  nda_signed: ["escrow_opened", "canceled"],
  escrow_opened: ["inspection", "canceled"],
  inspection: ["docs_released", "canceled"],
  docs_released: ["funds_cleared", "canceled"],
  funds_cleared: ["closed", "canceled"],
  closed: [],
  rejected: [],
  withdrawn: [],
  canceled: [],
}

export async function POST(req: NextRequest) {
  try {
    const authz = req.headers.get("authorization") || ""
    const idToken = authz.startsWith("Bearer ") ? authz.slice(7) : ""
    if (!idToken) return NextResponse.json({ error: "missing token" }, { status: 401 })
    const decoded = await getAuth().verifyIdToken(idToken)
    const uid = decoded.uid

    const { dealId, nextStatus } = await req.json()
    if (!dealId || !nextStatus) return NextResponse.json({ error: "invalid" }, { status: 400 })

    const ref = db.collection("deals").doc(dealId)
    const snap = await ref.get()
    if (!snap.exists) return NextResponse.json({ error: "not found" }, { status: 404 })

    const deal = snap.data()!
    const party = [deal.buyerId, deal.sellerId, ...(deal.staffIds || [])].includes(uid)
    if (!party) return NextResponse.json({ error: "forbidden" }, { status: 403 })

    const allowed = allowedTransitions[deal.status] || []
    if (!allowed.includes(nextStatus)) {
      return NextResponse.json({ error: `illegal transition ${deal.status} -> ${nextStatus}` }, { status: 400 })
    }

    await ref.update({
      status: nextStatus,
      updatedAt: FieldValue.serverTimestamp(),
      lastActorId: uid,
    })

    await ref.collection("timeline").add({
      ts: FieldValue.serverTimestamp(),
      actorId: uid,
      type: "status.changed",
      data: { from: deal.status, to: nextStatus },
    })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "server error" }, { status: 500 })
  }
}
