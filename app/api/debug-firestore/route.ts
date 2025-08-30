// app/api/debug-firestore/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const ref = await db.collection("__debug").add({
      hello: "world",
      at: new Date(),
    })
    return NextResponse.json({ ok: true, wroteDocId: ref.id })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "unknown" }, { status: 500 })
  }
}
