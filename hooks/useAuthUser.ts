"use client"
// DEPRECATED shim — keep old call sites working
import { useAuth } from "@/lib/auth"
export function useAuthUser() {
  const { user, loading } = useAuth()
  return { user, loading }
}
