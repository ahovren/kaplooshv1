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

              <p className="text-muted-foreground">
                This Mutual Non-Disclosure Agreement (“Agreement”) is entered into between the owner of the listing 
                entitled <strong>{listingTitle}</strong> (“Disclosing Party”) and the undersigned party (“Receiving Party”).
              </p>

              <div>
                <h4 className="font-semibold mb-2">1. Definition of Confidential Information</h4>
                <p className="text-muted-foreground">
                  “Confidential Information” means all non-public, proprietary, or confidential information relating to the 
                  Listing, including but not limited to business plans, financial statements, domain names, code repositories, 
                  customer lists, intellectual property, marketing data, and any other information marked or reasonably understood 
                  as confidential.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">2. Obligations</h4>
                <p className="text-muted-foreground">
                  Receiving Party agrees to: (a) hold the Confidential Information in strict confidence; (b) use it solely for 
                  evaluating a potential transaction regarding the Listing; (c) not disclose it to any third party without 
                  Disclosing Party’s prior written consent; and (d) protect it with the same care as its own confidential information, 
                  but no less than reasonable care.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">3. Non-Solicitation & Non-Circumvention</h4>
                <p className="text-muted-foreground">
                  Receiving Party shall not, directly or indirectly, solicit or do business with the Disclosing Party’s customers, 
                  employees, contractors, or suppliers identified through Confidential Information, nor bypass the Kaploosh platform 
                  to negotiate outside this Agreement.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">4. Exceptions</h4>
                <p className="text-muted-foreground">
                  Obligations do not apply to information that: (a) is publicly available without breach; (b) was lawfully obtained 
                  without duty of confidentiality; (c) was independently developed without reference to Confidential Information; 
                  or (d) must be disclosed by law, provided prompt notice is given.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">5. Term & Survival</h4>
                <p className="text-muted-foreground">
                  This Agreement remains in effect for three (3) years from the date of signing. Confidentiality obligations for 
                  trade secrets survive indefinitely.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">6. Remedies</h4>
                <p className="text-muted-foreground">
                  Receiving Party acknowledges that monetary damages may be inadequate, and Disclosing Party is entitled to seek 
                  injunctive relief, specific performance, and recovery of reasonable attorneys’ fees in case of breach.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">7. Governing Law</h4>
                <p className="text-muted-foreground">
                  This Agreement is governed by Delaware law, with exclusive venue in state or federal courts located in Delaware.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">8. Entire Agreement & Electronic Execution</h4>
                <p className="text-muted-foreground">
                  This Agreement constitutes the entire understanding between the parties. Execution by electronic acceptance, 
                  including checkbox, IP address, and timestamp, shall be deemed valid and enforceable.
                </p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  By signing this NDA, you acknowledge that you have read and agree to all terms and conditions herein. This 
                  Agreement is legally binding and enforceable.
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
