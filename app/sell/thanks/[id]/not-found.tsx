import { Suspense } from "react"
import NotFoundScreen from "./NotFoundScreen"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <NotFoundScreen />
    </Suspense>
  )
}
