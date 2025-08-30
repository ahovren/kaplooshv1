// lib/firestore-adapters.ts
type FSTimestampLike = { toDate?: () => Date } | Date | null | undefined

export function fsToDate(v: FSTimestampLike): Date | undefined {
  if (!v) return undefined
  if (v instanceof Date) return v
  if (typeof (v as any).toDate === "function") return (v as any).toDate()
  return undefined
}

export function normalizeDates<T extends Record<string, any>>(obj: T): T {
  if (!obj || typeof obj !== "object") return obj
  const out: any = Array.isArray(obj) ? [] : {}
  for (const [k, val] of Object.entries(obj)) {
    if (val && typeof val === "object") {
      if ((val as any).toDate) {
        out[k] = fsToDate(val as any)
      } else if (Array.isArray(val)) {
        out[k] = val.map((x) => (x && typeof x === "object" && (x as any).toDate ? fsToDate(x as any) : normalizeDates(x as any)))
      } else {
        out[k] = normalizeDates(val as any)
      }
    } else {
      out[k] = val
    }
  }
  return out as T
}
