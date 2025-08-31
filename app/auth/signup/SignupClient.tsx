"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import Link from "next/link"
import { useMemo, useState } from "react"
import { Eye, EyeOff, Mail } from "lucide-react"
import { useSearchParams, useRouter } from "next/navigation"
// import type { CheckedState } from "@radix-ui/react-checkbox"
import { getFirebase } from "@/lib/firebase"
import {
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification, // ⭐
  setPersistence, // ⭐
  browserLocalPersistence, // ⭐
} from "firebase/auth"
import { doc, serverTimestamp, setDoc } from "firebase/firestore"

import Turnstile from "@/components/common/Turnstile"

const signupSchema = z
  .object({
    displayName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, "You must accept the terms and conditions"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

type SignupForm = z.infer<typeof signupSchema>

function sanitizeNext(value: string | null): string {
  if (!value) return "/account"
  const v = value.trim().replace(/^[\u0000-\u001F]+/, "")
  if (v.includes("://") || v.startsWith("//")) return "/account"
  if (!v.startsWith("/")) return "/account"
  return v
}

// ⭐ prevent account enumeration
function friendlySignupError() {
  return "Failed to create account. Please try again."
}

export default function SignupClient() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [tsToken, setTsToken] = useState<string | null>(null)

  const search = useSearchParams()
  const router = useRouter()
  const rawNext = search.get("next")
  const next = useMemo(() => sanitizeNext(rawNext), [rawNext]) // ⭐

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) })

  const acceptTerms = watch("acceptTerms")
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY // ⭐
  const hasTurnstile = Boolean(turnstileSiteKey) // ⭐

  async function verifyTurnstile() {
    if (!hasTurnstile) {
      return process.env.NODE_ENV !== "production" // allow in dev; fail-closed in prod
    }
    if (!tsToken) return false
    try {
      const r = await fetch("/api/turnstile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tsToken }),
      })
      const json = await r.json()
      return !!json?.success
    } catch {
      return false
    }
  }

  async function ensureUserProfile(
    u: { uid: string; email: string | null; displayName: string | null },
    source: "password" | "google",
  ) {
    const { db } = getFirebase()
    const userRef = doc(db, "users", u.uid)
    await setDoc(
      userRef,
      {
        uid: u.uid,
        email: (u.email || "").toLowerCase(),
        displayName: u.displayName || "",
        provider: source,
        role: "user", // ⭐ also enforce in Firestore rules
        termsAccepted: acceptTerms === true,
        termsAcceptedAt: serverTimestamp(),
        onboarded: false,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      },
      { merge: true }
    )
  }

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true)
    setError(null)
    try {
      const ok = await verifyTurnstile()
      if (!ok) {
        setError("Please complete the verification.")
        return
      }

      const { auth } = getFirebase()
      await setPersistence(auth, browserLocalPersistence) // ⭐ explicit persistence
      const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password)

      if (data.displayName) {
        await updateProfile(cred.user, { displayName: data.displayName })
      }

      // ⭐ optional but recommended: email verification
      try {
        await sendEmailVerification(cred.user)
      } catch (e) {
        if (process.env.NODE_ENV !== "production") console.warn("sendEmailVerification:", e)
      }

      await ensureUserProfile(
        { uid: cred.user.uid, email: cred.user.email, displayName: cred.user.displayName },
        "password",
      )

      setSuccess(true)
    } catch (e) {
      if (process.env.NODE_ENV !== "production") {
        // @ts-expect-error best-effort
        console.warn("Signup error:", e?.code || e?.message || e)
      }
      setError(friendlySignupError())
    } finally {
      setIsLoading(false)
    }
  }

  const onGoogle = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // ⭐ enforce terms for Google too
      if (!acceptTerms) {
        setError("You must accept the terms and conditions.")
        return
      }

      const ok = await verifyTurnstile()
      if (!ok) {
        setError("Please complete the verification.")
        return
      }

      const { auth } = getFirebase()
      await setPersistence(auth, browserLocalPersistence) // ⭐
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: "select_account" })
      const cred = await signInWithPopup(auth, provider)

      await ensureUserProfile(
        { uid: cred.user.uid, email: cred.user.email, displayName: cred.user.displayName },
        "google",
      )

      router.replace(next)
    } catch (e) {
      if (process.env.NODE_ENV !== "production") {
        // @ts-expect-error best-effort
        console.warn("Google signup error:", e?.code || e?.message || e)
      }
      setError("Google sign-in failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-green-600">Account Created!</CardTitle>
            <CardDescription>
              We&apos;ve sent a verification email to your inbox (if required). Please verify to activate your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href={`/auth/login${rawNext ? `?next=${encodeURIComponent(rawNext)}` : ""}`}>Continue to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <CardDescription>Join Kaploosh and start buying or selling businesses</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Full Name</Label>
              <Input
                id="displayName"
                type="text"
                placeholder="Enter your full name"
                {...register("displayName")}
                className={errors.displayName ? "border-destructive" : ""}
                autoComplete="name"
                autoFocus
              />
              {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...register("email")}
                className={errors.email ? "border-destructive" : ""}
                autoComplete="email"
                enterKeyHint="next"
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  {...register("password")}
                  className={`pr-10 ${errors.password ? "border-destructive" : ""}`}
                  autoComplete="new-password"
                  enterKeyHint="next"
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
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  {...register("confirmPassword")}
                  className={`pr-10 ${errors.confirmPassword ? "border-destructive" : ""}`}
                  autoComplete="new-password"
                  enterKeyHint="done"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
            </div>

            {/* Turnstile */}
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

            <div className="flex items-center space-x-2">
              <Checkbox
                id="acceptTerms"
                checked={watch("acceptTerms")}
                onCheckedChange={(checked: boolean) =>
                  setValue("acceptTerms", checked)
                }
              />
              <Label htmlFor="acceptTerms" className="text-sm">
                I agree to the{" "}
                <Link href="/terms" className="text-blue-600 hover:text-blue-500 transition-colors">Terms of Service</Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-blue-600 hover:text-blue-500 transition-colors">Privacy Policy</Link>
              </Label>
            </div>
            {errors.acceptTerms && <p className="text-sm text-destructive">{errors.acceptTerms.message}</p>}

            <Button type="submit" className="w-full" disabled={isLoading || (hasTurnstile && !tsToken)}>
              {isLoading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <Separator />

          <Button
            type="button"
            variant="outline"
            className="w-full bg-transparent"
            disabled={isLoading || (hasTurnstile && !tsToken) || !acceptTerms} // ⭐ enforce terms for Google
            onClick={onGoogle}
          >
            <Mail className="mr-2 h-4 w-4" />
            Continue with Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={`/auth/login${rawNext ? `?next=${encodeURIComponent(rawNext)}` : ""}`}
              className="text-blue-600 hover:text-blue-500 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
