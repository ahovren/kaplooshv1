"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { User as FirebaseUser } from "firebase/auth"
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from "firebase/auth"
import { getFirebase } from "../lib/firebase"  // <— changed

type BasicUser = { uid: string; email: string | null; displayName?: string | null }
type AnyUser = FirebaseUser | BasicUser | null

type AuthContextType = {
  user: AnyUser
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, displayName?: string) => Promise<void>
  logout: () => Promise<void>
  forgotPassword: (email: string) => Promise<void>
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>
}

const IS_MOCK = process.env.NEXT_PUBLIC_FIREBASE_MOCK === "1"
const MOCK_KEY = "kaploosh:mock_user"

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth } = getFirebase() // <— changed
  const [user, setUser] = useState<AnyUser>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (IS_MOCK) {
      try {
        const raw = localStorage.getItem(MOCK_KEY)
        if (raw) setUser(JSON.parse(raw))
      } catch {}
      setLoading(false)
      return
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u ?? null)
      setLoading(false)
    })
    return () => unsub()
  }, [auth])

  const login = async (email: string, password: string) => {
    if (IS_MOCK) {
      const u: BasicUser = { uid: `mock_${Date.now()}`, email, displayName: email.split("@")[0] }
      setUser(u)
      try { localStorage.setItem(MOCK_KEY, JSON.stringify(u)) } catch {}
      return
    }
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signup = async (email: string, password: string, displayName?: string) => {
    if (IS_MOCK) {
      const u: BasicUser = { uid: `mock_${Date.now()}`, email, displayName: displayName ?? email.split("@")[0] }
      setUser(u)
      try { localStorage.setItem(MOCK_KEY, JSON.stringify(u)) } catch {}
      return
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (displayName) await updateProfile(cred.user, { displayName })
  }

  const logout = async () => {
    if (IS_MOCK) {
      setUser(null)
      try { localStorage.removeItem(MOCK_KEY) } catch {}
      return
    }
    await signOut(auth)
  }

  const forgotPassword = async (email: string) => {
    if (IS_MOCK) return
    await sendPasswordResetEmail(auth, email)
  }

  const getIdToken = async (forceRefresh = false) => {
    if (IS_MOCK) return "mock-token"
    const u = auth.currentUser
    return u ? u.getIdToken(forceRefresh) : null
  }

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login,
      signup,
      logout,
      forgotPassword,
      getIdToken,
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
