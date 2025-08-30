// app/api/valuations/[id]/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/firebase/firebaseAdmin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Small helper to support Next 15 where `params` may be a Promise
async function getIdFromCtx(
  ctx: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  // @ts-ignore - duck type check for Promise-like
  const p = typeof (ctx.params as any)?.then === "function"
    ? await (ctx.params as Promise<{ id: string }>)
    : (ctx.params as { id: string })
  return p?.id
}

export async function GET(
  _req: Request,
  ctx: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  const id = await getIdFromCtx(ctx)
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 })

  const snap = await db.collection("valuations").doc(id).get()
  if (!snap.exists) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 })

  return NextResponse.json({ ok: true, id, data: snap.data() })
}

export async function PATCH(
  req: Request,
  ctx: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  const id = await getIdFromCtx(ctx)
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 })

  let body: any = {}
  try {
    body = await req.json()
  } catch {
    // ignore bad JSON; we'll treat as empty update
  }

  const update: any = { updatedAt: new Date() }
  if ("email" in body) update.email = body.email ?? null
  if ("inputs" in body) update.inputs = body.inputs ?? {}
  if ("calc" in body) update.result = body.calc ?? {}
  if ("status" in body) update.status = body.status

  // no-op guard
  if (Object.keys(update).length <= 1) {
    return NextResponse.json({ ok: false, error: "Nothing to update" }, { status: 400 })
  }

  await db.collection("valuations").doc(id).set(update, { merge: true })
  return NextResponse.json({ ok: true, id })
}

export async function DELETE(
  _req: Request,
  ctx: { params: { id: string } } | { params: Promise<{ id: string }> }
) {
  const id = await getIdFromCtx(ctx)
  if (!id) return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 })

  await db.collection("valuations").doc(id).delete()
  return NextResponse.json({ ok: true, id })
}
