export default function Loading() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-2/3 rounded bg-muted" />
        <div className="h-24 rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-48 rounded bg-muted" />
          <div className="h-48 rounded bg-muted" />
        </div>
      </div>
    </div>
  )
}
