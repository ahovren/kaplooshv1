"use client" 

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="container mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Listing not found</h1>
      <p className="mt-2 text-muted-foreground">Double-check the link or head back to your dashboard.</p>
      <Button asChild className="mt-6">
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  )
}
