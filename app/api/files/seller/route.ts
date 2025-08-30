import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const listingId = searchParams.get("listingId")
    if (!listingId) return NextResponse.json({ error: "listingId required" }, { status: 400 })

    // Phase filter + order newest first
    const snap = await db.collection("files")
      .where("listingId", "==", listingId)
      .where("phase", "==", "SELLER_ONLY")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get()

    const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    return NextResponse.json({ ok: true, rows })
  } catch (e:any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
