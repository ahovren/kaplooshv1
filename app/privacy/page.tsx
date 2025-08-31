import { Suspense } from "react"
import PrivacyContent from "./PrivacyContent"

export const dynamic = "force-dynamic" // keeps it streamable
export const revalidate = 0

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PrivacyContent />
    </Suspense>
  )
}
