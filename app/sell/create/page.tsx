// app/sell/create/page.tsx
"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getFirebase } from "../../../lib/firebase"
import { createListingSchema, type CreateListing } from "../../../lib/schemas"
import { useForm, Controller, useFieldArray } from "react-hook-form"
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

// 🔧 new: Firestore client calls
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore"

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

// ---------------------------------------------
// Helpers
// ---------------------------------------------
function toCreateListingPayload(data: CreateListing) {
  return {
    // Firestore /listings fields (public-ish)
    title: data.title,
    description: data.summary,               // map "summary" → "description"
    category: data.category,
    monetizationModel: data.monetization,    // rename to final field
    status: "pending" as const,
    askingPrice: data.askingPrice,
    revenue: data.revenue,
    profit: data.profit,
    trailing12: data.trailing12,
    traffic: data.traffic,
    techStack: data.techStack ?? [],
    assets: data.assets ?? [],
    ndaRequired: data.ndaRequired ?? true,
    // sensitive goes to separate collection
    sensitive: {
      domain: data.sensitive?.domain ?? "",
      repoUrls: data.sensitive?.repoUrls ?? [],
      analyticsLinks: data.sensitive?.analyticsLinks ?? [],
      docs: data.sensitive?.docs ?? [],
    },
  }
}

async function saveAvailability(
  uid: string,
  slots: Array<{ day: string; time: string; timezone: string }>
) {
  // Upsert into sellerSettings/{uid}, keeping any other fields intact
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

  // auth-ready gate
  const [authReady, setAuthReady] = useState(false)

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
      askingPrice: 0,
      revenue: 0,
      profit: 0,
      trailing12: 0,
      traffic: 0,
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
        category: parsed.category,
        monetization: parsed.monetization,
        askingPrice: parsed.askingPrice ?? 0,
        revenue: parsed.revenue ?? 0,
        profit: parsed.profit ?? 0,
        trailing12: parsed.trailing12 ?? 0,
        traffic: parsed.traffic ?? 0,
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
  } = useFieldArray({ control, name: "availableCallTimes" })

  const techStack = watch("techStack") || []

  const addTechStack = (tech: string) => {
    if (tech && !techStack.includes(tech)) {
      setValue("techStack", [...techStack, tech])
      setTechStackInput("")
    }
  }

  const removeTechStack = (tech: string) => {
    setValue("techStack", techStack.filter((t) => t !== tech))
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

  const addCallTime = () => {
    appendCallTime({ day: "monday", time: "9:00 AM", timezone: "MST" })
  }

  const sendToLoginWithDraft = (draft: unknown) => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) } catch {}
    window.location.href = `/auth/login?next=${encodeURIComponent("/sell/create")}`
  }

  const onSubmit = async (data: CreateListing) => {
    setIsSubmitting(true)
    try {
      const { auth, db } = getFirebase()
      const effectiveUser = user ?? auth.currentUser
      if (!effectiveUser) {
        toast({ title: "Authentication required", description: "Please log in to create a listing." })
        sendToLoginWithDraft(data)
        return
      }

      const payload = toCreateListingPayload(data)

      // 1) write /listings with ownerId and timestamps
      const listingRef = await addDoc(collection(db, "listings"), {
        ownerId: effectiveUser.uid,
        title: payload.title,
        description: payload.description,
        category: payload.category,
        monetizationModel: payload.monetizationModel,
        status: payload.status,
        askingPrice: Number(payload.askingPrice) || 0,
        revenue: Number(payload.revenue) || 0,
        profit: Number(payload.profit) || 0,
        trailing12: Number(payload.trailing12) || 0,
        traffic: Number(payload.traffic) || 0,
        techStack: payload.techStack,
        assets: payload.assets,
        ndaRequired: payload.ndaRequired,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      // 2) write /listingSensitive/{listingId} (optional but recommended)
      await setDoc(doc(db, "listingSensitive", listingRef.id), {
        domain: payload.sensitive.domain || "",
        repoUrls: payload.sensitive.repoUrls || [],
        analyticsLinks: payload.sensitive.analyticsLinks || [],
        docs: payload.sensitive.docs || [],
        grantedTo: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true })

      // 3) save availability if provided
      if (data.availableCallTimes?.length) {
        await saveAvailability(effectiveUser.uid, data.availableCallTimes)
      }

      try { localStorage.removeItem(DRAFT_KEY) } catch {}
      toast({ title: "Listing submitted", description: "We’ll review it and notify you once it’s live." })
      // singular route
      useRouter().push(`/listing/${listingRef.id}`)
      router.push(`/listing/${listingRef.id}`)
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
        <Progress value={progress} className="mb-4" />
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

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Step 1: Basic Information */}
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
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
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
                {errors.summary && <p className="text-sm text-destructive">{errors.summary.message}</p>}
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
                      <Select value={field.value} onValueChange={field.onChange}>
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
                  {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Monetization Model *</Label>
                  <Controller
                    name="monetization"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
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
                  {errors.monetization && <p className="text-sm text-destructive">{errors.monetization.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Financial Details */}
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
                    type="number"
                    placeholder="450000"
                    {...register("askingPrice", { valueAsNumber: true })}
                    className={errors.askingPrice ? "border-destructive" : ""}
                  />
                  {errors.askingPrice && <p className="text-sm text-destructive">{errors.askingPrice.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="revenue">Annual Revenue ($) *</Label>
                  <Input
                    id="revenue"
                    type="number"
                    placeholder="180000"
                    {...register("revenue", { valueAsNumber: true })}
                    className={errors.revenue ? "border-destructive" : ""}
                  />
                  {errors.revenue && <p className="text-sm text-destructive">{errors.revenue.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profit">Annual Profit ($) *</Label>
                  <Input
                    id="profit"
                    type="number"
                    placeholder="108000"
                    {...register("profit", { valueAsNumber: true })}
                    className={errors.profit ? "border-destructive" : ""}
                  />
                  {errors.profit && <p className="text-sm text-destructive">{errors.profit.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trailing12">Trailing 12 Months Revenue ($) *</Label>
                  <Input
                    id="trailing12"
                    type="number"
                    placeholder="180000"
                    {...register("trailing12", { valueAsNumber: true })}
                    className={errors.trailing12 ? "border-destructive" : ""}
                  />
                  {errors.trailing12 && <p className="text-sm text-destructive">{errors.trailing12.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="traffic">Monthly Traffic *</Label>
                  <Input
                    id="traffic"
                    type="number"
                    placeholder="25000"
                    {...register("traffic", { valueAsNumber: true })}
                    className={errors.traffic ? "border-destructive" : ""}
                  />
                  {errors.traffic && <p className="text-sm text-destructive">{errors.traffic.message}</p>}
                </div>
              </div>

              {watchedValues.askingPrice && watchedValues.revenue && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Revenue Multiple: {((watchedValues.askingPrice || 0) / (watchedValues.revenue || 1)).toFixed(1)}x
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 3: Technical Information */}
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
                  <Button type="button" variant="outline" onClick={() => addTechStack(techStackInput)} className="bg-transparent">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Common technologies:</p>
                  <div className="flex flex-wrap gap-2">
                    {commonTechStack.map((tech) => (
                      <Button
                        key={tech}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addTechStack(tech)}
                        disabled={techStack.includes(tech)}
                        className="bg-transparent"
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
                      {techStack.map((tech) => (
                        <Badge key={tech} variant="secondary" className="flex items-center gap-1">
                          {tech}
                          <button type="button" onClick={() => removeTechStack(tech)} className="ml-1 hover:text-destructive">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {errors.techStack && <p className="text-sm text-destructive">{errors.techStack.message}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Availability & Scheduling */}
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
                  <Button type="button" variant="outline" onClick={addCallTime} size="sm">
                    <Plus className="h-4 w-4 mr-2" />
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
                          <Select value={field.value} onValueChange={field.onChange}>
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
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                            <SelectContent>
                              {timeSlots.map((time) => (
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
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger>
                              <SelectValue />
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

                    <Button type="button" variant="outline" size="sm" onClick={() => removeCallTime(index)} className="bg-transparent">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {callTimeFields.length > 0 && (
                  <div className="bg-muted/50 p-3 rounded-lg text-sm">
                    <p className="font-medium mb-1">Call Guidelines:</p>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Calls are typically 30 minutes long</li>
                      <li>• Buyers will receive a calendar invite with video call details</li>
                      <li>• You can reschedule if needed by contacting the buyer</li>
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Confidential Details */}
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

        {/* Step 6: Review & Submit */}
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
                  <p><strong>Asking Price:</strong> ${watchedValues.askingPrice?.toLocaleString()}</p>
                  <p><strong>Annual Revenue:</strong> ${watchedValues.revenue?.toLocaleString()}</p>
                  <p><strong>Annual Profit:</strong> ${watchedValues.profit?.toLocaleString()}</p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Technology Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {(watchedValues.techStack ?? []).map((tech) => (
                      <Badge key={tech} variant="outline">{tech}</Badge>
                    ))}
                  </div>
                </div>

                {watchedValues.availableCallTimes?.length ? (
                  <div>
                    <h3 className="font-semibold mb-2">Availability</h3>
                    <div className="space-y-1">
                      {watchedValues.availableCallTimes.map((slot, i) => (
                        <p key={i} className="text-sm">
                          <strong>{slot.day}:</strong> {slot.time} {slot.timezone}
                        </p>
                      ))}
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
    </div>
  )
}
