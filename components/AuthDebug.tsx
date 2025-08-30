// app/_components/AuthDebug.tsx
"use client"
import { useAuth } from "@/lib/auth"
export default function AuthDebug() {
  const { user, loading } = useAuth()
  if (process.env.NODE_ENV !== "development") return null
  return (
    <div className="fixed bottom-2 right-2 text-xs bg-black/70 text-white px-2 py-1 rounded z-50">
      {loading ? "auth: loading" : user ? `auth: ${user?.email ?? "mock-user"}` : "auth: none"}
    </div>
  )
}
