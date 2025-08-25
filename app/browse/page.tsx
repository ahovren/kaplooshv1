"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Search, Filter, SlidersHorizontal, TrendingUp, DollarSign, Users, Calendar } from "lucide-react"
import Link from "next/link"
import { mockListings } from "@/lib/mock-data"
import { formatCurrency, formatNumber, calculateMultiple, debounce } from "@/lib/utils"
import type { Listing } from "@/lib/schemas"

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

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedMonetization, setSelectedMonetization] = useState("all")
  const [priceRange, setPriceRange] = useState([0, 1000000])
  const [revenueRange, setRevenueRange] = useState([0, 500000])
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState("newest")

  // Debounced search
  const debouncedSearch = useMemo(() => debounce((query: string) => setSearchQuery(query), 300), [])

  const filteredListings = useMemo(() => {
    let filtered = mockListings.filter((listing) => listing.status === "live")

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (listing) =>
          listing.title.toLowerCase().includes(query) ||
          listing.summary.toLowerCase().includes(query) ||
          listing.category.toLowerCase().includes(query) ||
          listing.techStack.some((tech) => tech.toLowerCase().includes(query)),
      )
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter((listing) => listing.category === selectedCategory)
    }

    // Monetization filter
    if (selectedMonetization !== "all") {
      filtered = filtered.filter((listing) => listing.monetization === selectedMonetization)
    }

    // Price range filter
    filtered = filtered.filter(
      (listing) => listing.askingPrice >= priceRange[0] && listing.askingPrice <= priceRange[1],
    )

    // Revenue range filter
    filtered = filtered.filter((listing) => listing.revenue >= revenueRange[0] && listing.revenue <= revenueRange[1])

    // Sort
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.askingPrice - b.askingPrice)
        break
      case "price-high":
        filtered.sort((a, b) => b.askingPrice - a.askingPrice)
        break
      case "revenue-high":
        filtered.sort((a, b) => b.revenue - a.revenue)
        break
      case "multiple-low":
        filtered.sort(
          (a, b) => calculateMultiple(a.askingPrice, a.revenue) - calculateMultiple(b.askingPrice, b.revenue),
        )
        break
      case "newest":
      default:
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
    }

    return filtered
  }, [searchQuery, selectedCategory, selectedMonetization, priceRange, revenueRange, sortBy])

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Businesses</h1>
        <p className="text-muted-foreground">Discover profitable online businesses ready for acquisition</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search businesses, categories, or technologies..."
            className="pl-10"
            onChange={(e) => debouncedSearch(e.target.value)}
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap gap-4 items-center">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedMonetization} onValueChange={setSelectedMonetization}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Monetization" />
            </SelectTrigger>
            <SelectContent>
              {monetizationTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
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

        {/* Advanced Filters */}
        {showFilters && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Advanced Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Price Range: {formatCurrency(priceRange[0])} - {formatCurrency(priceRange[1])}
                </Label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={1000000}
                  min={0}
                  step={10000}
                  className="w-full"
                />
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">
                  Revenue Range: {formatCurrency(revenueRange[0])} - {formatCurrency(revenueRange[1])}
                </Label>
                <Slider
                  value={revenueRange}
                  onValueChange={setRevenueRange}
                  max={500000}
                  min={0}
                  step={5000}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Results */}
      <div className="mb-4 flex justify-between items-center">
        <p className="text-muted-foreground">
          {filteredListings.length} business{filteredListings.length !== 1 ? "es" : ""} found
        </p>
      </div>

      {/* Listings Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredListings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {filteredListings.length === 0 && (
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
          <Badge variant="secondary" className="capitalize">
            {listing.category}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {listing.monetization}
          </Badge>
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
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <div>
                <p className="font-semibold">{formatCurrency(listing.askingPrice)}</p>
                <p className="text-muted-foreground">Asking Price</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <div>
                <p className="font-semibold">{formatCurrency(listing.revenue)}</p>
                <p className="text-muted-foreground">Annual Revenue</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-600" />
              <div>
                <p className="font-semibold">{formatNumber(listing.traffic)}</p>
                <p className="text-muted-foreground">Monthly Traffic</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-orange-600" />
              <div>
                <p className="font-semibold">{multiple}x</p>
                <p className="text-muted-foreground">Revenue Multiple</p>
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <p className="text-sm font-medium mb-2">Tech Stack</p>
            <div className="flex flex-wrap gap-1">
              {listing.techStack.slice(0, 3).map((tech) => (
                <Badge key={tech} variant="outline" className="text-xs">
                  {tech}
                </Badge>
              ))}
              {listing.techStack.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{listing.techStack.length - 3} more
                </Badge>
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
