"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth"
import { getFirebase } from "@/lib/firebase"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Mail } from "lucide-react"
import Turnstile from "@/components/common/Turnstile"

// ---------- schema ----------
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})
type LoginForm = z.infer<typeof loginSchema>

// ---------- helpers ----------
function sanitizeNext(value: string | null): string {
  if (!value) return "/account"
  // strip control chars
  const v = value.replace(/^[\u0000-\u001F]+/, "")
  // reject absolute URLs or protocol-relative
  if (v.includes("://") || v.startsWith("//")) return "/account"
  // must start with single slash
  if (!v.startsWith("/")) return "/account"
  return v
}

// keep user message generic to avoid account enumeration
function friendlyAuthError(): string {
  return "Sign-in failed. Check your email and password."
}

export default function LoginClient() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tsToken, setTsToken] = useState<string | null>(null)

  const router = useRouter()
  const search = useSearchParams()
  const safeNext = sanitizeNext(search.get("next"))

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const hasTurnstile = Boolean(turnstileSiteKey)

  const finish = () => router.replace(safeNext)

  async function verifyTurnstile(): Promise<boolean> {
    // If Turnstile not configured, don’t block login in dev; in prod, require it
    if (!hasTurnstile) {
      return process.env.NODE_ENV !== "production"
    }
    if (!tsToken) return false
    try {
      const r = await fetch("/api/turnstile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tsToken }),
      })
      const json = (await r.json()) as { success?: boolean }
      return !!json?.success
    } catch {
      return false
    }
  }

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    setError(null)
    try {
      const ok = await verifyTurnstile()
      if (!ok) {
        setError("Please complete the verification.")
        return
      }
      const { auth } = getFirebase()
      // explicit persistence (optional but tidy)
      await setPersistence(auth, browserLocalPersistence)
      await signInWithEmailAndPassword(auth, data.email.trim(), data.password)
      finish()
    } catch (e) {
      if (process.env.NODE_ENV !== "production") {
        // @ts-expect-error best-effort debug
        console.warn("Auth error:", e?.code || e?.message || e)
      }
      setError(friendlyAuthError())
    } finally {
      setIsLoading(false)
    }
  }

  const onGoogle = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const ok = await verifyTurnstile()
      if (!ok) {
        setError("Please complete the verification.")
        return
      }
      const { auth } = getFirebase()
      await setPersistence(auth, browserLocalPersistence)
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: "select_account" })
      await signInWithPopup(auth, provider)
      finish()
    } catch (e) {
      if (process.env.NODE_ENV !== "production") {
        // @ts-expect-error best-effort debug
        console.warn("Google auth error:", e?.code || e?.message || e)
      }
      setError("Google sign-in failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>Sign in to your Kaploosh account</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                enterKeyHint="next"
                autoFocus
                {...register("email")}
                className={errors.email ? "border-destructive" : ""}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  enterKeyHint="done"
                  {...register("password")}
                  className={`pr-10 ${errors.password ? "border-destructive" : ""}`}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Cloudflare Turnstile under password */}
            {hasTurnstile ? (
              <Turnstile
                siteKey={turnstileSiteKey!}
                onVerify={(t) => setTsToken(t)}
                onExpire={() => setTsToken(null)}
                className="mt-1"
                theme="auto"
              />
            ) : process.env.NODE_ENV !== "production" ? (
              <p className="text-xs text-amber-600">Turnstile site key missing (dev only).</p>
            ) : null}

            <div className="flex items-center justify-between">
              <Link
                href="/auth/reset-password"
                className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading || (hasTurnstile && !tsToken)}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <Separator />

          <Button
            type="button"
            variant="outline"
            className="w-full bg-transparent"
            disabled={isLoading || (hasTurnstile && !tsToken)}
            onClick={onGoogle}
          >
            <Mail className="mr-2 h-4 w-4" />
            Continue with Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Don’t have an account{" "}
            <Link
              href={`/auth/signup${search.get("next") ? `?next=${encodeURIComponent(sanitizeNext(search.get("next")))}` : ""}`}
              className="text-blue-600 hover:text-blue-500"
            >
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
