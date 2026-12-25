import { createElement, useMemo, useState } from "react"
import { Copy, Search } from "lucide-react"
import { toast } from "sonner"
import lucideData from "@/helper/tags.json"
import { resolveIcon } from "@/helper/functions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeading } from "./PageHeading"

const icons = Object.entries(lucideData)
const pageSize = 48

export default function LucideIconBrowser() {
  const [search, setSearch] = useState("")
  const [limit, setLimit] = useState(pageSize)
  const matches = useMemo(() => {
    const query = search.trim().toLowerCase()
    return icons.filter(([name, tags]) => name.toLowerCase().includes(query) ||
      (Array.isArray(tags) && tags.some(tag => tag.toLowerCase().includes(query))))
  }, [search])

  async function copy(name) {
    try {
      await navigator.clipboard.writeText(name)
      toast.success(`Copied ${name}`)
    } catch {
      toast.error(`Couldn’t copy ${name}. Check your clipboard permissions.`)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading title="Icons" description="Select an icon to copy its name." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"/>
          <Input aria-label="Search icons" placeholder="Search by name or tag" className="h-10 pl-10"
            value={search} onChange={event => { setSearch(event.target.value); setLimit(pageSize) }}/>
        </div>
        <p role="status" className="text-sm text-muted-foreground">{matches.length} {matches.length === 1 ? "icon" : "icons"}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,210px),1fr))] gap-3">
        {matches.slice(0, limit).map(([name]) => (
          <button key={name} type="button" onClick={() => copy(name)} aria-label={`Copy ${name}`} title={name}
            className="group flex min-w-0 items-center gap-3 rounded-xl border bg-card p-4 text-left text-sm transition-colors hover:border-primary hover:bg-accent">
            {createElement(resolveIcon(name), { className: "size-5 shrink-0 text-primary" })}
            <span className="flex-1 truncate">{name}</span>
            <Copy className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"/>
          </button>
        ))}
      </div>
      {!matches.length && <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">No icons found. Try a different name or tag.</p>}
      {matches.length > limit && <Button variant="outline" onClick={() => setLimit(current => current + pageSize)}>Show more icons</Button>}
    </div>
  )
}
