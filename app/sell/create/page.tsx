// app/sell/create/page.tsx
import { Suspense } from "react"
import CreateListingScreen from "./CreateListingScreen"

export const dynamic = "force-dynamic" // optional, helps when URL drives UI

export default function Page() {
  return (
    <Suspense fallback={null}>
      <CreateListingScreen />
    </Suspense>
  )
}
