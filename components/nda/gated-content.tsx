"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { NDAModal } from "./nda-modal"
import { Shield, Lock, CheckCircle, ExternalLink, AlertTriangle } from "lucide-react"
import type { Listing, SignNDA } from "@/lib/schemas"

interface GatedContentProps {
  listing: Listing
  isAuthenticated: boolean
  hasSignedNDA: boolean
  onNDASign: (data: SignNDA) => Promise<void>
}

export function GatedContent({ listing, isAuthenticated, hasSignedNDA, onNDASign }: GatedContentProps) {
  const [showNDAModal, setShowNDAModal] = useState(false)
  const [ndaStatus, setNdaStatus] = useState(hasSignedNDA)

  useEffect(() => {
    setNdaStatus(hasSignedNDA)
  }, [hasSignedNDA])

  const handleNDASign = async (data: SignNDA) => {
    await onNDASign(data)
    setNdaStatus(true)
    setShowNDAModal(false)
  }

  if (!listing.ndaRequired) {
    return null
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Confidential Information
          </CardTitle>
          <CardDescription>This listing contains sensitive business information protected by NDA</CardDescription>
        </CardHeader>
        <CardContent>
          {!isAuthenticated ? (
            <UnauthenticatedState />
          ) : !ndaStatus ? (
            <NDAPendingState listingTitle={listing.title} onSignNDA={() => setShowNDAModal(true)} />
          ) : (
            <NDASigned listing={listing} />
          )}
        </CardContent>
      </Card>

      <NDAModal
        isOpen={showNDAModal}
        onClose={() => setShowNDAModal(false)}
        onSign={handleNDASign}
        listingId={listing.id}
        listingTitle={listing.title}
      />
    </>
  )
}

function UnauthenticatedState() {
  return (
    <Alert>
      <Lock className="h-4 w-4" />
      <AlertDescription>
        Please{" "}
        <a href="/auth/login" className="text-blue-600 hover:text-blue-500 underline">
          sign in
        </a>{" "}
        to access confidential business details.
      </AlertDescription>
    </Alert>
  )
}

interface NDAPendingStateProps {
  listingTitle: string
  onSignNDA: () => void
}

function NDAPendingState({ listingTitle, onSignNDA }: NDAPendingStateProps) {
  return (
    <div className="space-y-4">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Sign the NDA to access domain, repository links, analytics data, and other sensitive information for this
          business.
        </AlertDescription>
      </Alert>

      <div className="space-y-3">
        <h4 className="font-semibold">What you'll get access to:</h4>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Live domain and website access
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Source code repository links
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Analytics dashboards and traffic data
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Technical documentation and setup guides
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Financial breakdowns and revenue sources
          </li>
        </ul>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          The NDA is legally binding and protects both buyer and seller interests. Violation may result in legal action.
        </AlertDescription>
      </Alert>

      <Button onClick={onSignNDA} className="w-full">
        <Shield className="mr-2 h-4 w-4" />
        Sign NDA & View Confidential Details
      </Button>
    </div>
  )
}

interface NDASignedProps {
  listing: Listing
}

function NDASigned({ listing }: NDASignedProps) {
  if (!listing.sensitive) {
    return (
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          NDA signed successfully. No additional confidential information is available for this listing.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      <Alert>
        <CheckCircle className="h-4 w-4" />
        <AlertDescription>
          NDA signed. You now have access to confidential information. This data is protected and should not be shared.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {/* Domain Access */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Confidential</Badge>
            <h4 className="font-semibold">Live Domain</h4>
          </div>
          <div className="p-3 bg-muted/50 rounded-md">
            <a
              href={listing.sensitive.domain}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-500 inline-flex items-center gap-1 font-medium"
            >
              {listing.sensitive.domain}
              <ExternalLink className="h-3 w-3" />
            </a>
            <p className="text-sm text-muted-foreground mt-1">
              Live website - you can explore the full functionality and user experience
            </p>
          </div>
        </div>

        {/* Repository Links */}
        {listing.sensitive.repoUrls.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Confidential</Badge>
              <h4 className="font-semibold">Source Code Repository</h4>
            </div>
            <div className="p-3 bg-muted/50 rounded-md space-y-2">
              {listing.sensitive.repoUrls.map((url, index) => (
                <div key={index}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-500 inline-flex items-center gap-1 font-medium"
                  >
                    Repository {index + 1}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <p className="text-sm text-muted-foreground">
                    Complete source code with commit history and documentation
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Access */}
        {listing.sensitive.analyticsLinks.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Confidential</Badge>
              <h4 className="font-semibold">Analytics & Performance Data</h4>
            </div>
            <div className="p-3 bg-muted/50 rounded-md space-y-2">
              {listing.sensitive.analyticsLinks.map((url, index) => (
                <div key={index}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-500 inline-flex items-center gap-1 font-medium"
                  >
                    Analytics Dashboard {index + 1}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <p className="text-sm text-muted-foreground">
                    Real-time traffic, conversion rates, and user behavior data
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documentation */}
        {listing.sensitive.docs.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Confidential</Badge>
              <h4 className="font-semibold">Technical Documentation</h4>
            </div>
            <div className="p-3 bg-muted/50 rounded-md">
              <ul className="space-y-1">
                {listing.sensitive.docs.map((doc, index) => (
                  <li key={index} className="text-sm flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    {doc}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground mt-2">
                Comprehensive setup guides, API documentation, and operational procedures
              </p>
            </div>
          </div>
        )}
      </div>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          This information is confidential and protected by your signed NDA. Unauthorized sharing or use is prohibited.
        </AlertDescription>
      </Alert>
    </div>
  )
}
