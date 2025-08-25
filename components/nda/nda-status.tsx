"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, CheckCircle, FileText } from "lucide-react"
import { formatDate } from "@/lib/utils"
import type { NDA } from "@/lib/schemas"

interface NDAStatusProps {
  ndas: NDA[]
}

export function NDAStatus({ ndas }: NDAStatusProps) {
  if (ndas.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            NDAs Signed
          </CardTitle>
          <CardDescription>You haven't signed any NDAs yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            NDAs will appear here when you sign them to access confidential business information.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          NDAs Signed ({ndas.length})
        </CardTitle>
        <CardDescription>Non-disclosure agreements you've signed</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {ndas.map((nda) => (
            <div key={nda.id} className="flex items-center justify-between p-3 border rounded-md">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div>
                  <p className="font-medium">Listing {nda.listingId}</p>
                  <p className="text-sm text-muted-foreground">Signed {formatDate(nda.signedAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">v{nda.termsVersion}</Badge>
                <Badge variant="secondary">Active</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
