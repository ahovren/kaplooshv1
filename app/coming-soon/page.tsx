// app/coming-soon/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Coming Soon — Kaploosh",
  description:
    "Kaploosh is getting ready for launch. Join the waitlist or try our free business valuation in the meantime.",
}

export default function ComingSoonPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-3xl w-full text-center">
        <Badge className="mb-4" variant="secondary">
          Kaploosh
        </Badge>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          We’re polishing things up
        </h1>
        <p className="mt-4 text-muted-foreground">
          Listings and seller tools are almost ready. In the meantime, you can get a free valuation
          for your online business or hop on the waitlist to be first to know when we open.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild className="w-full sm:w-auto">
            <Link href="/valuations">Get a free valuation</Link>
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/auth/signup?next=/coming-soon">Join the waitlist</Link>
          </Button>
        </div>

        <div className="mt-10">
          <Card className="mx-auto w-full max-w-xl">
            <CardHeader>
              <CardTitle className="text-lg">What to expect</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Verified listings with clean, comparable metrics</p>
              <p>• Simple, transparent fees for buyers & sellers</p>
              <p>• Built-in valuation tools and guided listing creation</p>
            </CardContent>
          </Card>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          Have questions?{" "}
          <a href="mailto:support@kaploosh.com" className="underline underline-offset-4">
            support@kaploosh.com
          </a>
        </p>
      </div>
    </div>
  )
}
