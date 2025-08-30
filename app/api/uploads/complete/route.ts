import { NextRequest, NextResponse } from "next/server"
import { db, bucket } from "@/lib/firebase/firebaseAdmin"
import { getAuth } from "firebase-admin/auth"
import { FieldValue } from "firebase-admin/firestore"

// Expected JSON body:
// { listingId, path, filename, contentType, sizeBytes, uploaderId, docType? }
export async function POST(req: NextRequest) {
  try {
    // --- 1) verify Firebase ID token from Authorization header ---
    const authHeader = req.headers.get("authorization") || ""
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null
    if (!idToken) return NextResponse.json({ error: "Missing Authorization Bearer <idToken>" }, { status: 401 })

    const decoded = await getAuth().verifyIdToken(idToken).catch(() => null)
    if (!decoded) return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    const uid = decoded.uid

    // --- 2) read payload ---
    const { listingId, path, filename, contentType, sizeBytes, uploaderId, docType } = await req.json()

    if (!listingId || !path || !filename || !uploaderId) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }
    if (uploaderId !== uid) {
      return NextResponse.json({ error: "uploaderId does not match authenticated user" }, { status: 403 })
    }

    // --- 3) sanity: object exists in Storage ---
    const [exists] = await bucket.file(path).exists()
    if (!exists) return NextResponse.json({ error: "File not found in Storage" }, { status: 404 })

    // --- 4) write Firestore metadata (phase = SELLER_ONLY) ---
    const fileDoc = {
      listingId,
      dealId: null,
      uploaderId: uid,
      phase: "SELLER_ONLY",
      status: "PENDING",
      path,
      filename,
      contentType: contentType || "application/octet-stream",
      sizeBytes: Number(sizeBytes) || 0,
      docType: docType || "other",
      createdAt: FieldValue.serverTimestamp(),
      releasedAt: null,
    }

    const ref = await db.collection("files").add(fileDoc)

    // (Optional) basic audit event
    await db.collection("auditEvents").add({
      listingId,
      userId: uid,
      action: "UPLOAD",
      fileId: ref.id,
      createdAt: FieldValue.serverTimestamp(),
    }).catch(() => {})

    return NextResponse.json({ ok: true, id: ref.id })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}
