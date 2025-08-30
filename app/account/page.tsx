"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Shield, CreditCard, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

import { auth, db } from "@/lib/firebase"
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore"
import { updateProfile } from "firebase/auth"

type UserDoc = {
  uid: string
  displayName: string
  email: string
  role?: "buyer" | "seller" | "admin"
  createdAt?: any
  updatedAt?: any
  phone?: string
  company?: string
  bio?: string
  website?: string
}

function clean<T extends Record<string, any>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T
}

const BIO_MAX = 280

export default function AccountPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null)

  const [profileData, setProfileData] = useState({
    displayName: "",
    email: "",
    phone: "",
    company: "",
    bio: "",
    website: "",
  })

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      if (!u) {
        setUserDoc(null)
        setLoading(false)
        return
      }
      try {
        const uref = doc(db, "users", u.uid)
        const snap = await getDoc(uref)

        if (!snap.exists()) {
          const fresh: UserDoc = {
            uid: u.uid,
            displayName: u.displayName || "",
            email: u.email || "",
            role: "buyer",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
          await setDoc(uref, clean(fresh))
          setUserDoc({ ...fresh, createdAt: new Date(), updatedAt: new Date() } as any)
          setProfileData({
            displayName: fresh.displayName,
            email: fresh.email,
            phone: "",
            company: "",
            bio: "",
            website: "",
          })
        } else {
          const data = snap.data() as UserDoc
          setUserDoc({ ...data, uid: u.uid })
          setProfileData({
            displayName: data.displayName || "",
            email: data.email || u.email || "",
            phone: data.phone || "",
            company: data.company || "",
            bio: (data.bio || "").slice(0, BIO_MAX),
            website: data.website || "",
          })
        }
      } finally {
        setLoading(false)
      }
    })
    return () => unsub()
  }, [])

  const handleProfileSave = async () => {
    if (!userDoc) return
    setSaving(true)
    try {
      // tiny sanitizers
      const website = profileData.website?.trim()
      const normalizedWebsite =
        website && !/^https?:\/\//i.test(website) ? `https://${website}` : website
      const phone = profileData.phone?.trim()
      const bio = (profileData.bio || "").slice(0, BIO_MAX)

      // keep Auth displayName in sync
      const auser = auth.currentUser
      if (auser && auser.displayName !== profileData.displayName) {
        await updateProfile(auser, { displayName: profileData.displayName })
      }

      await updateDoc(doc(db, "users", userDoc.uid), clean({
        displayName: profileData.displayName,
        email: profileData.email, // contact email only
        phone,
        company: profileData.company?.trim(),
        bio,
        website: normalizedWebsite,
        updatedAt: serverTimestamp(),
      }))

      setUserDoc((prev) =>
        prev ? { ...prev, ...profileData, bio, website: normalizedWebsite, updatedAt: new Date() } : prev
      )
      toast({ title: "Saved", description: "Profile updated successfully." })
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Failed to update profile.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !userDoc) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    )
  }

  const joined =
    userDoc.createdAt?.toDate ? userDoc.createdAt.toDate() :
    typeof userDoc.createdAt === "string" ? new Date(userDoc.createdAt) :
    userDoc.createdAt || new Date()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="text-muted-foreground">Manage your profile</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Profile Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="pt-6 text-center">
              <Avatar className="h-20 w-20 mx-auto mb-4">
                <AvatarFallback className="text-lg">
                  {(userDoc.displayName || userDoc.email || "U").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-semibold mb-1">
                {userDoc.displayName || userDoc.email}
              </h3>
              <Badge variant="secondary" className="mb-2 capitalize">
                {userDoc.role || "buyer"}
              </Badge>
              <p className="text-sm text-muted-foreground mb-4">Member since {formatDate(joined)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs (Notifications removed) */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="displayName">Full Name</Label>
                      <Input
                        id="displayName"
                        value={profileData.displayName}
                        onChange={(e) => setProfileData((p) => ({ ...p, displayName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData((p) => ({ ...p, email: e.target.value }))}
                      />
                      <p className="mt-1 text-xs text-muted-foreground">
                        Changing sign-in email requires re-authentication; this updates your profile contact email only.
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="company">Company</Label>
                      <Input
                        id="company"
                        value={profileData.company}
                        onChange={(e) => setProfileData((p) => ({ ...p, company: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={profileData.website}
                      onChange={(e) => setProfileData((p) => ({ ...p, website: e.target.value }))}
                      placeholder="https://yourdomain.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio <span className="text-xs text-muted-foreground">(max {BIO_MAX} chars)</span></Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell others about yourself…"
                      value={profileData.bio}
                      onChange={(e) => {
                        const v = e.target.value.slice(0, BIO_MAX)
                        setProfileData((p) => ({ ...p, bio: v }))
                      }}
                      rows={4}
                      maxLength={BIO_MAX}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {profileData.bio.length}/{BIO_MAX}
                    </p>
                  </div>

                  <Button onClick={handleProfileSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Password & 2FA settings coming soon.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="billing">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Billing & Payments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">No transactions yet</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
