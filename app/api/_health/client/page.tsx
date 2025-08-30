"use client"
import { useEffect, useState } from "react"
import { getFirebase } from "@/lib/firebase/firebaseClient"

export default function ClientHealthPage() {
  const [state, setState] = useState<any>(null)

  useEffect(() => {
    try {
      const { app, auth, storage } = getFirebase()
      setState({
        appName: app.name,
        projectId: app.options.projectId,
        bucket: app.options.storageBucket,
        authReady: !!auth,
        storageReady: !!storage,
      })
    } catch (e:any) {
      setState({ error: String(e) })
    }
  }, [])

  return (
    <pre className="p-4 text-sm">{JSON.stringify(state, null, 2)}</pre>
  )
}
