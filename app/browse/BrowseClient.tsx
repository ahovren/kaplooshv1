"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Search, Filter, SlidersHorizontal, TrendingUp, DollarSign, Users, Calendar } from "lucide-react"
import { formatCurrency, formatNumber, calculateMultiple, debounce } from "@/lib/utils"
import type { Listing } from "@/lib/types"
import { db } from "@/lib/firebase/client"
import { collection, query, where, orderBy, limit, getDocs, Timestamp } from "firebase/firestore"

// Firestore → Listing normalizer
function normalizeListing(id: string, data: any): Listing {
  const createdAt =
    data?.createdAt instanceof Timestamp
      ? data.createdAt.toDate()
      : typeof data?.createdAt === "string"
      ? new Date(data.createdAt)
      : new Date()

  return {
    id,
    title: data.title ?? "Untitled",
    summary: data.summary ?? "",
    category: data.category ?? "other",
    monetization: data.monetization ?? "other",
    techStack: Array.isArray(data.techStack) ? (data.techStack as string[]) : [],
    askingPrice: Number(data.askingPrice ?? 0),
    revenue: Number(data.revenue ?? 0),
    traffic: Number(data.traffic ?? 0),
    status: data.status ?? "draft",
    createdAt,
  } as Listing
}

const categories = [
  { value: "all", label: "All Categories" },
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
  { value: "all", label: "All Types" },
  { value: "subscription", label: "Subscription" },
  { value: "one-time", label: "One-time" },
  { value: "advertising", label: "Advertising" },
  { value: "affiliate", label: "Affiliate" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "freemium", label: "Freemium" },
  { value: "marketplace", label: "Marketplace" },
  { value: "other", label: "Other" },
]

export default function BrowseClient() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedMonetization, setSelectedMonetization] = useState("all")
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1_000_000])
  const [revenueRange, setRevenueRange] = useState<[number, number]>([0, 500_000])
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState("newest")

  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const handlePriceChange = (v: number[]) =>
    setPriceRange([v[0] ?? 0, v[1] ?? 1_000_000] as [number, number])
  const handleRevenueChange = (v: number[]) =>
    setRevenueRange([v[0] ?? 0, v[1] ?? 500_000] as [number, number])

  const debouncedSearch = useMemo(() => debounce((q: string) => setSearchQuery(q), 300), [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        
        const ref = collection(db, "listings")
        
        const q = query(ref, where("status", "==", "live"), orderBy("createdAt", "desc"), limit(200))
        const snap = await getDocs(q)
        if (cancelled) return

        const items = snap.docs.map((d) => normalizeListing(d.id, d.data()))
        console.log("[browse] fetched", items.length, "listings")
        setListings(items)
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Failed to load listings")
        console.error("Failed to fetch listings:", e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => { cancelled = true }
  }, [])

  const filteredListings = useMemo(() => {
    let filtered = listings.slice()

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q) ||
          (l.techStack as string[]).some((t: string) => t.toLowerCase().includes(q))
      )
    }
    if (selectedCategory !== "all") filtered = filtered.filter((l) => l.category === selectedCategory)
    if (selectedMonetization !== "all") filtered = filtered.filter((l) => l.monetization === selectedMonetization)
    filtered = filtered.filter((l) => l.askingPrice >= priceRange[0] && l.askingPrice <= priceRange[1])
    filtered = filtered.filter((l) => l.revenue >= revenueRange[0] && l.revenue <= revenueRange[1])

    switch (sortBy) {
      case "price-low": filtered.sort((a, b) => a.askingPrice - b.askingPrice); break
      case "price-high": filtered.sort((a, b) => b.askingPrice - a.askingPrice); break
      case "revenue-high": filtered.sort((a, b) => b.revenue - a.revenue); break
      case "multiple-low":
        filtered.sort(
          (a, b) => calculateMultiple(a.askingPrice, a.revenue) - calculateMultiple(b.askingPrice, b.revenue)
        )
        break
      case "newest":
      default:
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
    }

    return filtered
  }, [listings, searchQuery, selectedCategory, selectedMonetization, priceRange, revenueRange, sortBy])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Businesses</h1>
        <p className="text-muted-foreground">Discover profitable online businesses ready for acquisition</p>
      </div>

      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search businesses, categories, or technologies..."
            className="pl-10"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-4 items-center">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={selectedMonetization} onValueChange={setSelectedMonetization}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Monetization" /></SelectTrigger>
            <SelectContent>
              {monetizationTypes.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="revenue-high">Revenue: High to Low</SelectItem>
              <SelectItem value="multiple-low">Multiple: Low to High</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="bg-transparent">
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Advanced Filters
          </Button>
        </div>

        {showFilters && (
          <Card>
            <CardHeader><CardTitle className="text-lg">Advanced Filters</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Price Range: {formatCurrency(priceRange[0])} - {formatCurrency(priceRange[1])}
                </Label>
                <Slider value={priceRange} onValueChange={handlePriceChange} max={1_000_000} min={0} step={10_000} />
              </div>
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Revenue Range: {formatCurrency(revenueRange[0])} - {formatCurrency(revenueRange[1])}
                </Label>
                <Slider value={revenueRange} onValueChange={handleRevenueChange} max={500_000} min={0} step={5_000} />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="mb-4 flex justify-between items-center">
        <p className="text-muted-foreground">
          {loading ? "Loading…" : `${filteredListings.length} business${filteredListings.length !== 1 ? "es" : ""} found`}
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {!loading && filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        {loading && Array.from({ length: 6 }).map((_, i) => (
          <Card key={`skeleton-${i}`} className="animate-pulse">
            <CardHeader>
              <div className="h-4 w-24 bg-muted rounded mb-2" />
              <div className="h-5 w-2/3 bg-muted rounded mb-1" />
              <div className="h-4 w-1/2 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-5 w-1/3 bg-muted rounded mb-2" />
              <div className="h-5 w-1/3 bg-muted rounded mb-2" />
              <div className="h-10 w-full bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>

      {!loading && filteredListings.length === 0 && (
        <div className="text-center py-12">
          <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No businesses found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria or filters</p>
        </div>
      )}
    </div>
  )
}

function ListingCard({ listing }: { listing: Listing }) {
  const multiple = calculateMultiple(listing.askingPrice, listing.revenue)
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge variant="secondary" className="capitalize">{listing.category}</Badge>
          <Badge variant="outline" className="capitalize">{listing.monetization}</Badge>
        </div>
        <CardTitle className="text-lg leading-tight">
          <Link href={`/listing/${listing.id}`} className="hover:text-blue-600 transition-colors">
            {listing.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2">{listing.summary}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <div>
                <p className="font-semibold">{formatCurrency(listing.askingPrice)}</p>
                <p className="text-muted-foreground">Asking Price</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <div>
                <p className="font-semibold">{formatCurrency(listing.revenue)}</p>
                <p className="text-muted-foreground">Annual Revenue</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <div>
                <p className="font-semibold">{formatNumber(listing.traffic)}</p>
                <p className="text-muted-foreground">Monthly Traffic</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <div>
                <p className="font-semibold">{multiple}x</p>
                <p className="text-muted-foreground">Revenue Multiple</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Tech Stack</p>
            <div className="flex flex-wrap gap-1">
              {(listing.techStack as string[]).slice(0, 3).map((tech: string) => (
                <Badge key={tech} variant="outline" className="text-xs">{tech}</Badge>
              ))}
              {(listing.techStack as string[]).length > 3 && (
                <Badge variant="outline" className="text-xs">+{(listing.techStack as string[]).length - 3} more</Badge>
              )}
            </div>
          </div>

          <Button asChild className="w-full">
            <Link href={`/listing/${listing.id}`}>View Details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
