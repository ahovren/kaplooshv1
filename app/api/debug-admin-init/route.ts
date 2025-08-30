// app/api/debug-admin-init/route.ts
import { NextResponse } from "next/server"
import { initializeApp, getApps, cert } from "firebase-admin/app"
import { getFirestore } from "firebase-admin/firestore"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function normalizePK(input?: string | null) {
  if (!input) return undefined
  return input.replace(/^"|"$/g, "").replace(/\\n/g, "\n")
}

export async function GET() {
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL
    const privateKey = normalizePK(process.env.FIREBASE_PRIVATE_KEY)

    if (!projectId || !clientEmail || !privateKey) {
      return NextResponse.json({
        ok: false,
        error: "Missing env",
        details: {
          FIREBASE_PROJECT_ID: !!projectId,
          FIREBASE_CLIENT_EMAIL: !!clientEmail,
          FIREBASE_PRIVATE_KEY: !!privateKey,
        }
      }, { status: 500 })
    }

    const app =
      getApps()[0] ||
      initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
      })

    const db = getFirestore(app)
    const ref = await db.collection("__debug").add({ ping: "pong", t: new Date() })

    return NextResponse.json({ ok: true, wroteDocId: ref.id })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "unknown" }, { status: 500 })
  }
}
