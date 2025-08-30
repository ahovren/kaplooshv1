// app/api/valuations/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type PersistBody = {
  userId?: string | null
  email?: string | null
  inputs?: Record<string, any> | null
  calc?: Record<string, any> | null
  requestedAt?: string
}

export async function GET() {
  return NextResponse.json({ ok: true, collection: "valuations" })
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as PersistBody | null

    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Body must be an object" }, { status: 400 })
    }

    // ---- derive client info from headers (req.ip does NOT exist) ----
    const fwd = req.headers.get("x-forwarded-for") || ""
    const ip =
      (fwd ? fwd.split(",")[0].trim() : undefined) ||
      req.headers.get("x-real-ip") ||
      undefined
    const userAgent = req.headers.get("user-agent") || undefined

    // Guard: never pass null as the document itself
    const doc = {
      userId: body.userId ?? null,
      email: body.email ?? null,
      inputs: body.inputs ?? {},     // object, not null
      result: body.calc ?? {},       // object, not null
      requestedAt: body.requestedAt ? new Date(body.requestedAt) : new Date(),
      completedAt: new Date(),
      client: {
        ip: ip ?? null,
        userAgent: userAgent ?? null,
      },
      meta: {
        source: "web",
        version: 1,
      },
      status: "completed" as const,
    }

    const ref = await db.collection("valuations").add(doc)
    return NextResponse.json({ ok: true, id: ref.id })
  } catch (err: any) {
    console.error("valuations write error:", err)
    return NextResponse.json(
      { ok: false, error: err?.message ?? "Unknown error" },
      { status: 500 }
    )
  }
}
