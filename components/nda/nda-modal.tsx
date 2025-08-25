"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signNdaSchema, type SignNDA } from "@/lib/schemas"
import { Shield, FileText, AlertTriangle } from "lucide-react"

interface NDAModalProps {
  isOpen: boolean
  onClose: () => void
  onSign: (data: SignNDA) => Promise<void>
  listingId: string
  listingTitle: string
}

export function NDAModal({ isOpen, onClose, onSign, listingId, listingTitle }: NDAModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SignNDA>({
    resolver: zodResolver(signNdaSchema),
    defaultValues: {
      listingId,
      acceptTerms: false,
    },
  })

  const onSubmit = async (data: SignNDA) => {
    setIsSubmitting(true)
    setError(null)

    try {
      await onSign(data)
      reset()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign NDA")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      reset()
      setError(null)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Non-Disclosure Agreement
          </DialogTitle>
          <DialogDescription>Sign this NDA to access confidential information for "{listingTitle}"</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert>
            <FileText className="h-4 w-4" />
            <AlertDescription>
              This NDA protects sensitive business information including domain names, repository links, financial
              details, and analytics data.
            </AlertDescription>
          </Alert>

          <ScrollArea className="h-64 w-full border rounded-md p-4">
            <div className="space-y-4 text-sm">
              <h3 className="font-semibold text-base">MUTUAL NON-DISCLOSURE AGREEMENT</h3>

              <div>
                <h4 className="font-semibold mb-2">1. Definition of Confidential Information</h4>
                <p className="text-muted-foreground">
                  "Confidential Information" means any and all non-public, proprietary, or confidential information
                  disclosed by either party, including but not limited to: business plans, financial information,
                  customer lists, technical data, trade secrets, know-how, research, product plans, products, services,
                  customers, customer lists, markets, software, developments, inventions, processes, formulas,
                  technology, designs, drawings, engineering, hardware configuration information, marketing, finances,
                  or other business information.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">2. Obligations</h4>
                <p className="text-muted-foreground">
                  Each party agrees to: (a) hold and maintain the Confidential Information in strict confidence; (b) not
                  disclose the Confidential Information to any third parties without prior written consent; (c) not use
                  the Confidential Information for any purpose other than evaluating potential business opportunities;
                  (d) protect the Confidential Information with the same degree of care used to protect its own
                  confidential information, but in no event less than reasonable care.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">3. Exceptions</h4>
                <p className="text-muted-foreground">
                  The obligations above do not apply to information that: (a) is or becomes publicly available through
                  no breach of this Agreement; (b) is rightfully received from a third party without breach of any
                  confidentiality obligation; (c) is independently developed without use of or reference to Confidential
                  Information; (d) is required to be disclosed by law or court order.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">4. Term</h4>
                <p className="text-muted-foreground">
                  This Agreement shall remain in effect for a period of three (3) years from the date of execution, or
                  until terminated by either party with thirty (30) days written notice.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">5. Return of Information</h4>
                <p className="text-muted-foreground">
                  Upon termination of this Agreement or upon request, each party shall promptly return or destroy all
                  documents, materials, and other tangible manifestations of Confidential Information.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">6. Remedies</h4>
                <p className="text-muted-foreground">
                  Each party acknowledges that any breach of this Agreement may cause irreparable harm for which
                  monetary damages would be inadequate, and therefore agrees that the non-breaching party shall be
                  entitled to seek injunctive relief and other equitable remedies.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">7. Governing Law</h4>
                <p className="text-muted-foreground">
                  This Agreement shall be governed by and construed in accordance with the laws of the State of
                  Delaware, without regard to its conflict of laws principles.
                </p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  By signing this NDA, you agree to be bound by all terms and conditions set forth above. This agreement
                  is legally binding and enforceable.
                </p>
              </div>
            </div>
          </ScrollArea>

          <div className="space-y-4">
            <div className="flex items-start space-x-2">
              <Controller
                name="acceptTerms"
                control={control}
                render={({ field }) => (
                  <Checkbox id="acceptTerms" checked={field.value} onCheckedChange={field.onChange} className="mt-1" />
                )}
              />
              <Label htmlFor="acceptTerms" className="text-sm leading-relaxed">
                I have read, understood, and agree to be bound by the terms of this Non-Disclosure Agreement. I
                understand that this is a legally binding contract and that violation of its terms may result in legal
                action.
              </Label>
            </div>
            {errors.acceptTerms && <p className="text-sm text-destructive">{errors.acceptTerms.message}</p>}

            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                Your IP address and timestamp will be recorded for legal purposes when you sign this NDA.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="bg-transparent"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing NDA..." : "Sign NDA & Access Information"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
