// components/auth/protected-route.tsx
"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Lock } from "lucide-react"

import { useAuth } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface ProtectedRouteProps {
  children: React.ReactNode
  requireEmailVerification?: boolean
}

export function ProtectedRoute({
  children,
  requireEmailVerification = false,
}: ProtectedRouteProps) {
  const { user } = useAuth() // <-- no `loading` on your AuthContextType
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()

  // Build the current route (path + query) for ?next=
  const current = search?.toString() ? `${pathname}?${search.toString()}` : pathname

  // Simple client-hydration guard to prevent flash before context is ready
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])

  // Redirect unauthenticated users (once hydrated)
  useEffect(() => {
    if (!hydrated) return
    if (!user) {
      router.replace(`/auth/login?next=${encodeURIComponent(current)}`)
    }
  }, [hydrated, user, router, current])

  // Loading UI while we wait for hydration or redirect
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  // Fallback UI (very brief) if user is not present while redirecting
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>You need to be signed in to access this page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full">
              <Link href={`/auth/login?next=${encodeURIComponent(current)}`}>Sign In</Link>
            </Button>
            <Button asChild variant="outline" className="w-full bg-transparent">
              <Link href={`/auth/signup?next=${encodeURIComponent(current)}`}>Create Account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Optional email verification gate
  if (requireEmailVerification && !user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Email Verification Required</CardTitle>
            <CardDescription>
              Please verify your email address to continue. Check your inbox for a verification link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => window.location.reload()}>
              I&apos;ve verified my email
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
