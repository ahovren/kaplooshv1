// app/api/_lib/guard.ts
import { z } from "zod"

export function requireMethod(req: Request, method: string) {
  if (req.method !== method) throw new Response("Method Not Allowed", { status: 405 })
}

export async function getJson<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<z.infer<T>> {
  const body = await req.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw new Response("Invalid payload", { status: 400 })
  return parsed.data
}
