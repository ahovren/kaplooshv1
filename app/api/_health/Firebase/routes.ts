import { NextResponse } from "next/server"
import { db, bucket } from "@/lib/firebase/firebaseAdmin"

export async function GET() {
  try {
    // ping Firestore by fetching a non-existent doc (no write)
    const ping = await db.doc("__health__/ping").get()
    const projectId = process.env.FIREBASE_PROJECT_ID
    const bucketName = bucket.name

    return NextResponse.json({
    ok: true,
    bucket: bucketName,
    firestoreExistsCheck: ping.exists,
    })

  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message || String(e) }, { status: 500 })
  }
}
