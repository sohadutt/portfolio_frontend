import { Loader2 } from "lucide-react"

export function PageHeading({ title, description, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 border-b pb-7">
      <div className="min-w-0">
        <h1 className="builder-title">{title}</h1>
        {description && <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  )
}

export function DashboardLoading({ label }) {
  return (
    <div role="status" className="flex min-h-[40svh] items-center justify-center gap-3 text-sm text-muted-foreground">
      <Loader2 className="size-5 animate-spin text-primary" /> {label}
    </div>
  )
}
