import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight, Layers3, Mail, Palette } from "lucide-react"
import { BuilderHeader } from "@/components/BuilderHeader"
import { PalettePicker } from "@/components/PalettePicker"
import { savedPalette, usePalette } from "@/hooks/use-palette"

const features = [
  [Layers3, "Portfolio versions", "Choose which projects and roles to include for each audience."],
  [Palette, "Custom themes", "Pick a color and check how it looks in light and dark mode."],
  [Mail, "Contact inbox", "Read messages from your portfolio and flag the ones that need a reply."],
]

export default function HomePage() {
  const signedIn = Boolean(localStorage.getItem("access_token"))
  const [selected, setSelected] = useState(savedPalette)
  usePalette(selected, true)
  useEffect(() => {
    document.title = "Portfolio Builder"
  }, [])

  return <div className="flex min-h-svh flex-col">
    <BuilderHeader>
      <Link className="ink-button" to={signedIn ? "/dashboard" : "/login"}>{signedIn ? "Dashboard" : "Log in"}</Link>
    </BuilderHeader>
    <main className="folio-width flex-1">
      <div className="grid items-center gap-10 py-14 md:grid-cols-2 lg:gap-20 lg:py-24">
        <section>
          <h1 className="builder-title">Build your portfolio</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            Add your projects, experience, and contact details. Share a link when you’re ready.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="ink-button" to={signedIn ? "/dashboard/portfolios" : "/login?mode=signup&source=portfolio-builder"}>
              {signedIn ? "Manage portfolios" : "Create a portfolio"} <ArrowRight size={16}/>
            </Link>
            <Link className="ink-button outline-action" to="/preview/1">View example <ArrowUpRight size={16}/></Link>
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl border bg-card">
          <Link to="/preview/1" className="relative block bg-background focus-visible:outline-offset-[-3px]" aria-label="View example portfolio">
            <img src="/assets/ridges.webp" alt="" className="theme-art aspect-[16/9] w-full object-cover"/>
            <span className="round-action absolute top-4 right-4"><ArrowUpRight size={17}/></span>
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
            <span className="text-sm font-medium capitalize">Theme: {selected.replace('theme-', '')}</span>
            <PalettePicker value={selected} onChange={setSelected}/>
          </div>
        </section>
      </div>
      <section className="grid gap-8 border-t py-10 sm:grid-cols-3">
        {features.map(([Icon, title, text]) => <article key={title}>
          <Icon className="mb-4 size-5 text-primary"/>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
        </article>)}
      </section>
    </main>
    <footer className="folio-width flex flex-wrap gap-5 border-t py-7 text-sm text-muted-foreground">
      <span className="mr-auto">© {new Date().getFullYear()} Portfolio Builder</span>
      <Link to="/">Portfolio</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link>
      <a href="https://github.com/sohadutt">GitHub</a>
    </footer>
  </div>
}
