"use client"
import { useEffect, useState } from "react"

export default function SellerFiles({ listingId }: { listingId: string }) {
  const [rows, setRows] = useState<any[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/files/seller?listingId=${listingId}`)
      .then(r => r.json())
      .then(d => d.ok ? setRows(d.rows) : setErr(d.error || "Failed"))
      .catch(e => setErr(String(e)))
      .finally(() => setLoading(false))
  }, [listingId])

  if (loading) return <p className="text-sm">Loading…</p>
  if (err) return <p className="text-sm text-red-500">{err}</p>

  return (
    <div className="border rounded-xl p-3">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
      <ul className="divide-y">
        {rows.map((f) => (
          <li key={f.id} className="py-2 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">{f.filename}</div>
              <div className="text-xs text-muted-foreground">
                {f.contentType} • {(f.sizeBytes/1024).toFixed(1)} KB
              </div>
            </div>
            <span className="text-xs px-2 py-1 rounded bg-amber-100">{f.phase}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
