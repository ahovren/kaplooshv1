"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Bell, Shield, CreditCard, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

import { getAuthInstance, getDb } from "@/lib/firebase"
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore"
import { updateProfile } from "firebase/auth"

type NotificationPrefs = {
  emailMessages: boolean
  emailOffers: boolean
  emailMarketing: boolean
  pushMessages: boolean
  pushOffers: boolean
}

type UserDoc = {
  uid: string
  displayName: string
  email: string
  role?: "buyer" | "seller" | "admin"
  createdAt?: any
  updatedAt?: any
  // profile
  phone?: string
  company?: string
  bio?: string
  website?: string
  // prefs
  notificationPrefs?: NotificationPrefs
}

// Remove any undefined fields before writing to Firestore
function clean<T extends Record<string, any>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T
}

export default function AccountPage() {
  const { toast } = useToast()
  const auth = useMemo(() => getAuthInstance(), [])
  const db = useMemo(() => getDb(), [])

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
  const [notifications, setNotifications] = useState<NotificationPrefs>({
    emailMessages: true,
    emailOffers: true,
    emailMarketing: false,
    pushMessages: true,
    pushOffers: false,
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
            notificationPrefs: {
              emailMessages: true,
              emailOffers: true,
              emailMarketing: false,
              pushMessages: true,
              pushOffers: false,
            },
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
          setNotifications(fresh.notificationPrefs!)
        } else {
          const data = snap.data() as UserDoc
          setUserDoc({ ...data, uid: u.uid })
          setProfileData({
            displayName: data.displayName || "",
            email: data.email || u.email || "",
            phone: data.phone || "",
            company: data.company || "",
            bio: data.bio || "",
            website: data.website || "",
          })
          setNotifications({
            emailMessages: data.notificationPrefs?.emailMessages ?? true,
            emailOffers: data.notificationPrefs?.emailOffers ?? true,
            emailMarketing: data.notificationPrefs?.emailMarketing ?? false,
            pushMessages: data.notificationPrefs?.pushMessages ?? true,
            pushOffers: data.notificationPrefs?.pushOffers ?? false,
          })
        }
      } finally {
        setLoading(false)
      }
    })
    return () => unsub()
  }, [auth, db])

  const handleProfileSave = async () => {
    if (!userDoc) return
    setSaving(true)
    try {
      // keep Auth displayName in sync
      const auser = auth.currentUser
      if (auser && auser.displayName !== profileData.displayName) {
        await updateProfile(auser, { displayName: profileData.displayName })
      }

      await updateDoc(doc(db, "users", userDoc.uid), clean({
        displayName: profileData.displayName,
        email: profileData.email, // note: does not change Auth email
        phone: profileData.phone,
        company: profileData.company,
        bio: profileData.bio,
        website: profileData.website,
        updatedAt: serverTimestamp(),
      }))

      setUserDoc((prev) => prev ? { ...prev, ...profileData, updatedAt: new Date() } : prev)
      toast({ title: "Profile Updated", description: "Your profile information has been saved." })
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Failed to update profile.", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const handleNotificationsSave = async () => {
    if (!userDoc) return
    setSaving(true)
    try {
      await updateDoc(doc(db, "users", userDoc.uid), {
        notificationPrefs: notifications,
        updatedAt: serverTimestamp(),
      })
      toast({ title: "Preferences Updated", description: "Notification preferences saved." })
    } catch (err: any) {
      toast({ title: "Error", description: err?.message || "Could not save preferences.", variant: "destructive" })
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
          <p className="text-muted-foreground">Manage your profile and preferences</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Profile Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="pt-6 text-center">
              <Avatar className="h-20 w-20 mx-auto mb-4">
                {/* no image; just initials */}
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

        {/* Settings Tabs */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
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
                    />
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell others about yourself and your experience..."
                      value={profileData.bio}
                      onChange={(e) => setProfileData((p) => ({ ...p, bio: e.target.value }))}
                      rows={4}
                    />
                  </div>

                  <Button onClick={handleProfileSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4">Email Notifications</h4>
                    <div className="space-y-4">
                      <RowSwitch
                        title="New Messages"
                        desc="Get notified when you receive new messages"
                        checked={notifications.emailMessages}
                        onChange={(checked) => setNotifications((p) => ({ ...p, emailMessages: checked }))}
                      />
                      <RowSwitch
                        title="New Offers"
                        desc="Get notified about offers on your listings"
                        checked={notifications.emailOffers}
                        onChange={(checked) => setNotifications((p) => ({ ...p, emailOffers: checked }))}
                      />
                      <RowSwitch
                        title="Marketing Updates"
                        desc="Receive updates about new features and tips"
                        checked={notifications.emailMarketing}
                        onChange={(checked) => setNotifications((p) => ({ ...p, emailMarketing: checked }))}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-4">Push Notifications</h4>
                    <div className="space-y-4">
                      <RowSwitch
                        title="Messages"
                        desc="Push notifications for new messages"
                        checked={notifications.pushMessages}
                        onChange={(checked) => setNotifications((p) => ({ ...p, pushMessages: checked }))}
                      />
                      <RowSwitch
                        title="Offers"
                        desc="Push notifications for new offers"
                        checked={notifications.pushOffers}
                        onChange={(checked) => setNotifications((p) => ({ ...p, pushOffers: checked }))}
                      />
                    </div>
                  </div>

                  <Button onClick={handleNotificationsSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Preferences"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security & Billing placeholders remain unchanged */}
            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-sm text-muted-foreground">
                    Password & 2FA flows typically require secure re-auth; we’ll wire these later.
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
                <CardContent className="space-y-6">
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

function RowSwitch({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string
  desc: string
  checked: boolean
  onChange: (c: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )
}
