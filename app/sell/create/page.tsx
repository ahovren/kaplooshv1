// app/sell/create/page.tsx
"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getFirebase } from "../../../lib/firebase"
import { useForm, Controller, useFieldArray, type SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Plus, X, Info, Calendar, Clock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth"

// 👇 unified schema + type from lib
import { createListingSchema, type CreateListing } from "@/lib/schemas/listing"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { addDoc, collection, doc, serverTimestamp, setDoc } from "firebase/firestore"

// ---------------------------------------------
// Config / constants
// ---------------------------------------------
const steps = [
  { id: 1, title: "Basic Information", description: "Tell us about your business" },
  { id: 2, title: "Financial Details", description: "Revenue, profit, and pricing" },
  { id: 3, title: "Technical Information", description: "Tech stack and assets" },
  { id: 4, title: "Availability & Scheduling", description: "Set your availability for calls" },
  { id: 5, title: "Confidential Details", description: "Sensitive information (optional)" },
  { id: 6, title: "Review & Submit", description: "Review your listing" },
]

const categories = [
  { value: "saas", label: "SaaS" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "content", label: "Content" },
  { value: "newsletter", label: "Newsletter" },
  { value: "marketplace", label: "Marketplace" },
  { value: "mobile-app", label: "Mobile App" },
  { value: "affiliate", label: "Affiliate" },
  { value: "dropshipping", label: "Dropshipping" },
  { value: "other", label: "Other" },
]

const monetizationTypes = [
  { value: "subscription", label: "Subscription" },
  { value: "one-time", label: "One-time" },
  { value: "advertising", label: "Advertising" },
  { value: "affiliate", label: "Affiliate" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "freemium", label: "Freemium" },
  { value: "marketplace", label: "Marketplace" },
  { value: "other", label: "Other" },
]

const commonTechStack = [
  "React","Next.js","Vue.js","Angular","Node.js","Express","Django","Flask",
  "Ruby on Rails","Laravel","WordPress","Shopify","PostgreSQL","MySQL","MongoDB",
  "Redis","AWS","Google Cloud","Vercel","Netlify","Stripe","PayPal",
]

const timeSlots = [
  "9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "12:00 PM","12:30 PM","1:00 PM","1:30 PM","2:00 PM","2:30 PM",
  "3:00 PM","3:30 PM","4:00 PM","4:30 PM","5:00 PM","5:30 PM",
]

const daysOfWeek = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
]

// LocalStorage key
const DRAFT_KEY = "kaploosh.createListingDraft.v1"

// Agreement text/version
const AGREEMENT_VERSION = "2025-08-30"
const AGREEMENT_TEXT = `
Kaploosh Seller Broker Agreement (v2025-08-30)

1. Appointment of Broker
By submitting this listing, you (“Seller”) appoint Kaploosh, LLC (“Broker”) as a non-exclusive broker to market and facilitate the sale of the business described herein.

2. Accuracy of Information
You represent and warrant that all information provided in this listing is accurate and complete to the best of your knowledge. You agree to promptly update any material changes.

3. Broker’s Duties
Kaploosh will:
• Host your listing on the Kaploosh marketplace.
• Present the business opportunity to qualified buyers.
• Facilitate introductions, communications, and transaction logistics.
• Provide optional post-acquisition advisory resources for buyers and sellers.

4. Seller’s Duties
You agree to:
• Cooperate with Kaploosh during due diligence and buyer inquiries.
• Maintain the confidentiality of buyer information.
• Refrain from engaging in fraudulent, misleading, or unlawful conduct.

5. Marketplace Fee
Kaploosh charges a success fee (percentage of transaction value) for deals closed through the platform. Exact terms will be disclosed before deal execution. Fees are due upon closing.

6. Confidentiality
Sensitive data (financials, analytics, code, etc.) will only be shared with buyers who have signed an NDA. Seller acknowledges responsibility for ensuring uploaded documents do not contain unrelated personal or third-party information.

7. No Guarantee of Sale
Kaploosh does not guarantee a sale, price, or timeline. We provide the marketplace and broker services in good faith but make no warranty of outcome.

8. Term & Termination
This agreement is effective as of the date of listing submission and remains in force until:
• The business is sold,
• The Seller withdraws the listing, or
• Kaploosh removes the listing due to policy violations.

9. Governing Law
This Agreement shall be governed by the laws of the State of Montana, without regard to its conflict of law principles.

By checking the box and signing your full legal name, you agree to these terms and appoint Kaploosh as your broker of record for this listing.
`

// ---------------------------------------------
// Helpers
// ---------------------------------------------
function parseNumLoose(v: unknown): number | undefined {
  if (typeof v === "number" && !Number.isNaN(v)) return v
  if (typeof v === "string") {
    const cleaned = v.replace(/[,$\s]/g, "")
    if (!cleaned) return undefined
    const n = Number(cleaned)
    return Number.isNaN(n) ? undefined : n
  }
  return undefined
}

async function saveAvailability(
  uid: string,
  slots: Array<{ day: string; time: string; timezone: string }>
) {
  const { db } = getFirebase()
  await setDoc(
    doc(db, "sellerSettings", uid),
    { uid, availableCallTimes: slots, updatedAt: serverTimestamp(), createdAt: serverTimestamp() },
    { merge: true }
  )
}

// ---------------------------------------------
// Component
// ---------------------------------------------
export default function CreateListingPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [techStackInput, setTechStackInput] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authReady, setAuthReady] = useState(false)

  // Agreement modal state
  const [showAgreement, setShowAgreement] = useState(false)
  const [agreementName, setAgreementName] = useState("")
  const [agreementChecked, setAgreementChecked] = useState(false)
  const [pendingFormData, setPendingFormData] = useState<CreateListing | null>(null)

  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()

  // Watch Firebase auth for initial ready
  useEffect(() => {
    const { auth } = getFirebase()
    const unsub = auth.onAuthStateChanged(() => setAuthReady(true))
    return () => unsub()
  }, [])

  const {
    register, handleSubmit, control, watch, setValue, reset,
    formState: { errors }, trigger,
  } = useForm<CreateListing>({
    resolver: zodResolver(createListingSchema) as any,
    defaultValues: {
      title: "",
      summary: "",
      category: undefined as unknown as CreateListing["category"],
      monetization: undefined as unknown as CreateListing["monetization"],
      askingPrice: "" as unknown as number,
      revenue: "" as unknown as number,
      profit: "" as unknown as number,
      trailing12: "" as unknown as number,
      traffic: "" as unknown as number,
      techStack: [],
      assets: [],
      ndaRequired: true,
      availableCallTimes: [],
      sensitive: { domain: "", repoUrls: [], analyticsLinks: [], docs: [] },
    },
  })

  // ---------- Load draft on mount ----------
  const watchedValues = watch()
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      reset({
        title: parsed.title ?? "",
        summary: parsed.summary ?? "",
        category: parsed.category || (undefined as unknown as CreateListing["category"]),
        monetization: parsed.monetization || (undefined as unknown as CreateListing["monetization"]),
        askingPrice: parsed.askingPrice ?? "",
        revenue: parsed.revenue ?? "",
        profit: parsed.profit ?? "",
        trailing12: parsed.trailing12 ?? "",
        traffic: parsed.traffic ?? "",
        techStack: parsed.techStack ?? [],
        assets: parsed.assets ?? [],
        ndaRequired: parsed.ndaRequired ?? true,
        availableCallTimes: parsed.availableCallTimes ?? [],
        sensitive: parsed.sensitive ?? { domain: "", repoUrls: [], analyticsLinks: [], docs: [] },
      })
      toast({ title: "Draft loaded", description: "We restored your saved draft." })
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---------- Debounced autosave ----------
  const saveTimer = useRef<number | null>(null)
  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(watchedValues))
      } catch {}
    }, 400)
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [watchedValues])

  const {
    fields: callTimeFields,
    append: appendCallTime,
    remove: removeCallTime,
  } = useFieldArray({
    control,
    name: "availableCallTimes",
  })

  const techStack = watch("techStack") || []

  const addTechStack = (tech: string) => {
    if (tech && !techStack.includes(tech)) {
      setValue("techStack", [...techStack, tech])
      setTechStackInput("")
    }
  }
  const removeTechStack = (tech: string) => {
    setValue("techStack", techStack.filter((t: string) => t !== tech))
  }

  const getFieldsForStep = (step: number): (keyof CreateListing)[] => {
    switch (step) {
      case 1: return ["title", "summary", "category", "monetization"]
      case 2: return ["askingPrice", "revenue", "profit", "trailing12", "traffic"]
      case 3: return ["techStack"]
      case 4: return ["availableCallTimes"]
      case 5: return ["ndaRequired", "sensitive"]
      default: return []
    }
  }

  const nextStep = async () => {
    const fieldsToValidate = getFieldsForStep(currentStep)
    const isValid = await trigger(fieldsToValidate as any)
    if (isValid) setCurrentStep((s) => s + 1)
  }
  const prevStep = () => setCurrentStep((s) => s - 1)
  const addCallTime = () => appendCallTime({ day: "monday", time: "9:00 AM", timezone: "MST" })

  const sendToLoginWithDraft = (draft: unknown) => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) } catch {}
    window.location.href = `/auth/login?next=${encodeURIComponent("/sell/create")}`
  }

  // submit invalid handler
  const onInvalid = (errs: unknown) => {
    console.debug("form invalid", errs)
    toast({
      title: "Missing info",
      description: "Please complete required fields (Category & Monetization are common culprits).",
      variant: "destructive",
    })
  }

  // 1) Handle submit → open agreement modal
  const onSubmit: SubmitHandler<CreateListing> = async (data) => {
    const { auth } = getFirebase()
    const effectiveUser = user ?? auth.currentUser
    if (!effectiveUser) {
      toast({ title: "Authentication required", description: "Please log in to create a listing." })
      sendToLoginWithDraft(data)
      return
    }
    setPendingFormData(data)
    setAgreementName(effectiveUser.displayName || "")
    setAgreementChecked(false)
    setShowAgreement(true)
  }

  // 2) Confirm signature → write to Firestore, route
  const onConfirmSign = async () => {
    if (!pendingFormData) return
    if (!agreementChecked || !agreementName.trim()) {
      return toast({
        title: "Signature required",
        description: "Please check the agreement and type your full legal name.",
        variant: "destructive",
      })
    }

    setIsSubmitting(true)
    try {
      const { auth, db } = getFirebase()
      const effectiveUser = user ?? auth.currentUser
      if (!effectiveUser) {
        toast({ title: "Authentication required", description: "Please log in to continue." })
        return
      }

      const p = pendingFormData

      // robust number parsing (extra safety; resolver already coerces)
      const askingPrice = parseNumLoose(p.askingPrice) ?? 0
      const revenue     = parseNumLoose(p.revenue) ?? 0
      const profit      = parseNumLoose(p.profit) ?? 0
      const trailing12  = parseNumLoose(p.trailing12) ?? 0
      const traffic     = parseNumLoose(p.traffic) ?? 0

      // sanitize sensitive payload
      const domain = (p.sensitive?.domain ?? "").trim()
      const repoUrls = (p.sensitive?.repoUrls ?? []).map((s: string) => (s ?? "").trim()).filter(Boolean)
      const analyticsLinks = (p.sensitive?.analyticsLinks ?? []).map((s: string) => (s ?? "").trim()).filter(Boolean)
      const docs = (p.sensitive?.docs ?? []).map((s: string) => (s ?? "").trim()).filter(Boolean)

      // listings
      const listingRef = await addDoc(collection(db, "listings"), {
        ownerId: effectiveUser.uid,
        sellerUid: effectiveUser.uid,
        title: p.title,
        description: (p.summary ?? "").trim(),
        category: p.category,
        monetizationModel: p.monetization,
        status: "in_review",
        askingPrice,
        revenue,
        profit,
        trailing12,
        traffic,
        techStack: p.techStack ?? [],
        assets: p.assets ?? [],
        ndaRequired: p.ndaRequired ?? true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      // listingSensitive
      await setDoc(
        doc(db, "listingSensitive", listingRef.id),
        {
          domain,
          repoUrls,
          analyticsLinks,
          docs,
          grantedTo: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )

      // availability
      if (p.availableCallTimes?.length) {
        await saveAvailability(effectiveUser.uid, p.availableCallTimes)
      }

      // agreement
      await setDoc(doc(db, "sellerAgreements", listingRef.id), {
        listingId: listingRef.id,
        sellerUid: effectiveUser.uid,
        signedName: agreementName.trim(),
        agreed: true,
        agreementVersion: AGREEMENT_VERSION,
        agreementText: AGREEMENT_TEXT.trim(),
        signedAt: serverTimestamp(),
      })

      try { localStorage.removeItem(DRAFT_KEY) } catch {}
      setShowAgreement(false)
      toast({ title: "Listing submitted", description: "Thanks! Your Seller Broker Agreement is on file. We’ll review shortly." })
      router.replace(`/sell/thanks/${listingRef.id}`)
    } catch (error: any) {
      console.error("Failed to create listing:", error)
      toast({
        title: "Couldn’t create listing",
        description: error?.message ?? "Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const progress = (currentStep / steps.length) * 100

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <h1 className="text-3xl font-bold mb-2">Create a Listing</h1>
        <p className="text-muted-foreground">List your business for sale on Kaploosh marketplace</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-medium">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-sm text-muted-foreground">{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} aria-label="Form completion progress" className="mb-4" />
        <div className="flex justify-between text-sm">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`text-center ${
                step.id === currentStep
                  ? "text-blue-600 font-medium"
                  : step.id < currentStep
                  ? "text-green-600"
                  : "text-muted-foreground"
              }`}
            >
              <p className="hidden sm:block">{step.title}</p>
              <p className="sm:hidden">{step.id}</p>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
        {/* Step 1 */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Tell us about your business</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Business Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Profitable SaaS Tool for Content Creators"
                  {...register("title")}
                  className={errors.title ? "border-destructive" : ""}
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message as string}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="summary">Business Summary *</Label>
                <Textarea
                  id="summary"
                  placeholder="Describe your business, its value proposition, target market, and key features..."
                  rows={4}
                  {...register("summary")}
                  className={errors.summary ? "border-destructive" : ""}
                />
                {errors.summary && <p className="text-sm text-destructive">{errors.summary.message as string}</p>}
                <p className="text-sm text-muted-foreground">
                  {watchedValues.summary?.length || 0} characters (minimum 50 required)
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={(field.value ?? "") as string}
                        onValueChange={(v) => field.onChange(v as CreateListing["category"])}
                      >
                        <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.category && <p className="text-sm text-destructive">{errors.category.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Monetization Model *</Label>
                  <Controller
                    name="monetization"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={(field.value ?? "") as string}
                        onValueChange={(v) => field.onChange(v as CreateListing["monetization"])}
                      >
                        <SelectTrigger className={errors.monetization ? "border-destructive" : ""}>
                          <SelectValue placeholder="Select monetization" />
                        </SelectTrigger>
                        <SelectContent>
                          {monetizationTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.monetization && <p className="text-sm text-destructive">{errors.monetization.message as string}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2 */}
        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Financial Details</CardTitle>
              <CardDescription>Provide accurate financial information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  All financial information will be verified during the review process. Please provide accurate data.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="askingPrice">Asking Price ($) *</Label>
                  <Input
                    id="askingPrice"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9,]*"
                    placeholder="450000"
                    {...register("askingPrice", {
                      setValueAs: (v) =>
                        v === "" ? undefined : Number(String(v).replace(/[,$\s]/g, "")),
                    })}
                    className={errors.askingPrice ? "border-destructive" : ""}
                  />
                  {errors.askingPrice && <p className="text-sm text-destructive">{errors.askingPrice.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="revenue">Annual Revenue ($) *</Label>
                  <Input
                    id="revenue"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9,]*"
                    placeholder="180000"
                    {...register("revenue", {
                      setValueAs: (v) =>
                        v === "" ? undefined : Number(String(v).replace(/[,$\s]/g, "")),
                    })}
                    className={errors.revenue ? "border-destructive" : ""}
                  />
                  {errors.revenue && <p className="text-sm text-destructive">{errors.revenue.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profit">Annual Profit ($) *</Label>
                  <Input
                    id="profit"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9,]*"
                    placeholder="108000"
                    {...register("profit", {
                      setValueAs: (v) =>
                        v === "" ? undefined : Number(String(v).replace(/[,$\s]/g, "")),
                    })}
                    className={errors.profit ? "border-destructive" : ""}
                  />
                  {errors.profit && <p className="text-sm text-destructive">{errors.profit.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trailing12">Trailing 12 Months Revenue ($) *</Label>
                  <Input
                    id="trailing12"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9,]*"
                    placeholder="180000"
                    {...register("trailing12", {
                      setValueAs: (v) =>
                        v === "" ? undefined : Number(String(v).replace(/[,$\s]/g, "")),
                    })}
                    className={errors.trailing12 ? "border-destructive" : ""}
                  />
                  {errors.trailing12 && <p className="text-sm text-destructive">{errors.trailing12.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="traffic">Monthly Traffic *</Label>
                  <Input
                    id="traffic"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9,]*"
                    placeholder="25000"
                    {...register("traffic", {
                      setValueAs: (v) =>
                        v === "" ? undefined : Number(String(v).replace(/[,$\s]/g, "")),
                    })}
                    className={errors.traffic ? "border-destructive" : ""}
                  />
                  {errors.traffic && <p className="text-sm text-destructive">{errors.traffic.message as string}</p>}
                </div>
              </div>

              {watchedValues.askingPrice && watchedValues.revenue && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Revenue Multiple: {(() => {
                      const ap = parseNumLoose(watchedValues.askingPrice) ?? 0
                      const rev = parseNumLoose(watchedValues.revenue) ?? 1
                      return (ap / rev).toFixed(1)
                    })()}x
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 3 */}
        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Technical Information</CardTitle>
              <CardDescription>Tell us about the technology behind your business</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Technology Stack *</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Add technology (e.g., React, Node.js)"
                    value={techStackInput}
                    onChange={(e) => setTechStackInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addTechStack(techStackInput)
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => addTechStack(techStackInput)}
                    className="bg-transparent"
                    aria-label="Add technology"
                  >
                    <Plus className="h-4 w-4" aria-hidden />
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Common technologies:</p>
                  <div className="flex flex-wrap gap-2">
                    {commonTechStack.map((tech: string) => (
                      <Button
                        key={tech}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addTechStack(tech)}
                        disabled={techStack.includes(tech)}
                        className="bg-transparent"
                        aria-label={`Add ${tech}`}
                      >
                        {tech}
                      </Button>
                    ))}
                  </div>
                </div>

                {techStack.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Selected technologies:</p>
                    <div className="flex flex-wrap gap-2">
                      {techStack.map((tech: string) => (
                        <Badge key={tech} variant="secondary" className="flex items-center gap-1">
                          {tech}
                          <button
                            type="button"
                            onClick={() => removeTechStack(tech)}
                            className="ml-1 hover:text-destructive"
                            aria-label={`Remove ${tech}`}
                          >
                            <X className="h-3 w-3" aria-hidden />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4 */}
        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Availability & Scheduling</CardTitle>
              <CardDescription>Set your availability for buyer calls</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Calendar className="h-4 w-4" />
                <AlertDescription>
                  Buyers will be able to schedule calls with you during these times. You can modify your availability later.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">Available Call Times</Label>
                  <Button type="button" variant="outline" onClick={addCallTime} size="sm" aria-label="Add time slot">
                    <Plus className="h-4 w-4 mr-2" aria-hidden />
                    Add Time Slot
                  </Button>
                </div>

                {callTimeFields.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No availability set yet</p>
                    <p className="text-sm">Add time slots when you're available for buyer calls</p>
                  </div>
                )}

                {callTimeFields.map((field, index) => (
                  <div key={field.id} className="flex gap-4 items-end p-4 border rounded-lg">
                    <div className="flex-1">
                      <Label>Day</Label>
                      <Controller
                        name={`availableCallTimes.${index}.day`}
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={(field.value ?? "") as string}
                            onValueChange={(v) => field.onChange(v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                            <SelectContent>
                              {daysOfWeek.map((day) => (
                                <SelectItem key={day.value} value={day.value}>
                                  {day.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="flex-1">
                      <Label>Time</Label>
                      <Controller
                        name={`availableCallTimes.${index}.time`}
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={(field.value ?? "") as string}
                            onValueChange={(v) => field.onChange(v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeSlots.map((time: string) => (
                                <SelectItem key={time} value={time}>
                                  {time}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="w-24">
                      <Label>Timezone</Label>
                      <Controller
                        name={`availableCallTimes.${index}.timezone`}
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={(field.value ?? "") as string}
                            onValueChange={(v) => field.onChange(v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="TZ" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="EST">EST</SelectItem>
                              <SelectItem value="CST">CST</SelectItem>
                              <SelectItem value="MST">MST</SelectItem>
                              <SelectItem value="PST">PST</SelectItem>
                              <SelectItem value="UTC">UTC</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeCallTime(index)}
                      className="bg-transparent"
                      aria-label="Remove time slot"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5 */}
        {currentStep === 5 && (
          <Card>
            <CardHeader>
              <CardTitle>Confidential Details</CardTitle>
              <CardDescription>Optional sensitive information (protected by NDA)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2">
                <Controller
                  name="ndaRequired"
                  control={control}
                  render={({ field }) => <Checkbox id="ndaRequired" checked={field.value} onCheckedChange={field.onChange} />}
                />
                <Label htmlFor="ndaRequired">Require NDA to view sensitive information</Label>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Sensitive information like domain names, repository links, and analytics data will only be shown to buyers who sign an NDA.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain URL</Label>
                  <Input id="domain" placeholder="https://yourbusiness.com" {...register("sensitive.domain")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="repoUrl">Repository URL</Label>
                  <Input id="repoUrl" placeholder="https://github.com/username/repo" {...register("sensitive.repoUrls.0")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="analyticsUrl">Analytics Dashboard URL</Label>
                  <Input id="analyticsUrl" placeholder="https://analytics.google.com/..." {...register("sensitive.analyticsLinks.0")} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 6 */}
        {currentStep === 6 && (
          <Card>
            <CardHeader>
              <CardTitle>Review & Submit</CardTitle>
              <CardDescription>Review your listing before submitting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Your listing will be reviewed by our team before going live.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Basic Information</h3>
                  <p><strong>Title:</strong> {watchedValues.title}</p>
                  <p><strong>Category:</strong> {watchedValues.category}</p>
                  <p><strong>Monetization:</strong> {watchedValues.monetization}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Financial Details</h3>
                  <p><strong>Asking Price:</strong> ${String(watchedValues.askingPrice ?? "")}</p>
                  <p><strong>Annual Revenue:</strong> ${String(watchedValues.revenue ?? "")}</p>
                  <p><strong>Annual Profit:</strong> ${String(watchedValues.profit ?? "")}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Technology Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {(watchedValues.techStack ?? []).map((tech: string) => (
                      <Badge key={tech} variant="outline">{tech}</Badge>
                    ))}
                  </div>
                </div>

                {watchedValues.availableCallTimes?.length ? (
                  <div>
                    <h3 className="font-semibold mb-2">Availability</h3>
                    <div className="space-y-1">
                      {watchedValues.availableCallTimes.map(
                        (slot: { day: string; time: string; timezone: string }, i: number) => (
                          <p key={`${slot.day}-${slot.time}-${i}`} className="text-sm">
                            <strong>{slot.day}:</strong> {slot.time} {slot.timezone}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 1} className="bg-transparent">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button type="button" onClick={nextStep}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting || !authReady}>
              {isSubmitting ? "Submitting..." : "Submit for Review"}
            </Button>
          )}
        </div>
      </form>

      {/* Agreement Modal */}
      <Dialog open={showAgreement} onOpenChange={(o) => !isSubmitting && setShowAgreement(o)}>
        <DialogContent className="sm:max-w-xl md:max-w-2xl p-0 overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-6 pt-5">
            <DialogTitle>Kaploosh – Seller Broker Agreement</DialogTitle>
          </DialogHeader>

          {/* Scrollable body */}
          <div className="px-6 pb-4 space-y-4">
            <div className="max-h-[60vh] overflow-y-auto rounded-md border bg-muted/30 p-3 text-sm whitespace-pre-line">
              {AGREEMENT_TEXT}
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="agree"
                  checked={agreementChecked}
                  onCheckedChange={(v) => setAgreementChecked(Boolean(v))}
                />
                <Label htmlFor="agree">I agree to the Seller Broker Agreement</Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signName">Type your full legal name to sign</Label>
                <Input
                  id="signName"
                  placeholder="Full legal name"
                  value={agreementName}
                  onChange={(e) => setAgreementName(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Sticky footer with actions */}
          <DialogFooter className="sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t bg-background p-4">
            <Button variant="outline" onClick={() => setShowAgreement(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={onConfirmSign} disabled={isSubmitting || !agreementChecked || !agreementName.trim()}>
              {isSubmitting ? "Submitting..." : "Sign & Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
