"use client"

import { useState } from "react"
import { getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getStorage, ref, uploadBytesResumable } from "firebase/storage"

export default function DealDocUploader({ listingId }: { listingId: string }) {
  const [pct, setPct] = useState<number | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  async function onPick(file: File) {
    setMsg(null); setPct(0)

    const app = getApp()
    const auth = getAuth(app)
    const storage = getStorage(app)

    const user = auth.currentUser
    if (!user) return setMsg("Sign in first.")

    const ext = (file.name.split(".").pop() || "bin").toLowerCase()
    const path = `listings/${listingId}/seller/${user.uid}/${crypto.randomUUID()}.${ext}`

    const task = uploadBytesResumable(
      ref(storage, path),
      file,
      { contentType: file.type || "application/octet-stream" }
    )

    task.on(
      "state_changed",
      s => setPct(Math.round(100 * s.bytesTransferred / s.totalBytes)),
      e => setMsg(e.message),
      async () => {
        // fetch fresh ID token
        const idToken = await user.getIdToken(true)
        const res = await fetch("/api/uploads/complete", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            listingId,
            path,
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            sizeBytes: file.size,
            uploaderId: user.uid,
            docType: "other",
          }),
        }).then(r => r.json())

        if (!res.ok && !res.id) {
          setMsg(res.error || "Metadata write failed")
        } else {
          setMsg("Uploaded ✅")
        }
        setPct(null)
      }
    )
  }

  return (
    <div className="grid gap-2">
      <input type="file" onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
      {pct !== null && <div className="text-sm">Uploading {pct}%</div>}
      {msg && <div className="text-sm">{msg}</div>}
      <p className="text-xs text-muted-foreground">PDF, images, DOCX — max 50MB.</p>
    </div>
  )
}
