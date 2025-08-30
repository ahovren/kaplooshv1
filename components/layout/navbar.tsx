"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Menu, User, LogOut, Settings, MessageSquare } from "lucide-react"

// ⚠️ Adjust this import to wherever you expose Firebase in your app.
// It should give you { auth } from firebase/auth.
import { getFirebase } from "@/lib/firebase/firebaseClient" // e.g. your helper that returns { auth }
import type { User as FirebaseUser } from "firebase/auth"
import { onAuthStateChanged, signOut } from "firebase/auth"

export function Navbar() {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [isReady, setIsReady] = useState(false)
  const ENABLE_BROWSE = process.env.NEXT_PUBLIC_ENABLE_BROWSE !== "1"
  const ENABLE_SELL = process.env.NEXT_PUBLIC_ENABLE_SELL !== "1"

  useEffect(() => {
    let unsub: (() => void) | undefined

    (async () => {
      try {
        const { auth } = await getFirebase()
        unsub = onAuthStateChanged(auth, (u) => {
          setUser(u)
          setIsReady(true)
        })
      } catch (e) {
        // If Firebase failed to init, still render gracefully
        console.error("Firebase init error in Navbar:", e)
        setIsReady(true)
      }
    })()

    return () => {
      if (unsub) unsub()
    }
  }, [])

  const handleLogout = async () => {
    try {
      const { auth } = await getFirebase()
      await signOut(auth)
    } catch (e) {
      console.error("Logout failed:", e)
    }
  }

  // Optional: a tiny placeholder so layout doesn't jump while we check auth
  const AuthButtons = () => {
    if (!isReady) {
      return (
        <div className="flex items-center space-x-2">
          <Button variant="ghost" disabled>…</Button>
          <Button disabled>…</Button>
        </div>
      )
    }

    // ✅ When authenticated: show single "My Account" button
    if (user) {
      return (
        <div className="flex items-center space-x-2">
        </div>
      )
    }

    // 🔓 Not authenticated: show Login / Sign Up
    return (
      <div className="flex items-center space-x-2">
        <Button asChild variant="ghost">
          <Link href="/auth/login">Login</Link>
        </Button>
        <Button asChild>
          <Link href="/auth/signup">Sign Up</Link>
        </Button>
      </div>
    )
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">K</span>
            </div>
            <span className="font-bold text-xl">Kaploosh</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/browse" className="text-foreground hover:text-blue-600 transition-colors">
              Buy
            </Link>
            <Link href="/sell/create" className="text-foreground hover:text-blue-600 transition-colors">
              Sell
            </Link>
            <Link href="/valuations" className="text-foreground hover:text-blue-600 transition-colors">
              Valuations
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Swap Login/Signup ↔ My Account */}
            <AuthButtons />

            {/* Optional avatar menu if you still want it while authenticated */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.photoURL ?? "/placeholder.svg?height=32&width=32"} alt="User" />
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                      <User className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Messages
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <Settings className="mr-2 h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile Menu */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/browse">Buy</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/sell/create">Sell</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/valuations">Valuations</Link>
                  </DropdownMenuItem>
                  {user && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/messages">Messages</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard">My Account</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
