import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, ArrowUpRight, Layers3, Mail, Palette } from "lucide-react"
import { BuilderHeader } from "@/components/BuilderHeader"
import { THEME_MAP } from "@/helper/functions"

const features = [
  [Layers3, "Portfolio versions", "Choose which projects and roles to include for each audience."],
  [Palette, "Custom themes", "Pick a color and check how it looks in light and dark mode."],
  [Mail, "Contact inbox", "Read messages from your portfolio and flag the ones that need a reply."],
]

export default function HomePage() {
  const signedIn = Boolean(localStorage.getItem("access_token"))
  const themes = Object.values(THEME_MAP)
  const [selected, setSelected] = useState(() => {
    const saved = localStorage.getItem("theme")
    return themes.includes(saved) ? saved : themes[0]
  })
  useEffect(() => {
    document.title = "Portfolio Builder"
    const root = document.documentElement
    root.classList.remove(...Object.values(THEME_MAP))
    root.classList.add(selected)
    localStorage.setItem("theme", selected)
  }, [selected])

  return <div className="flex min-h-svh flex-col">
    <BuilderHeader>
      <Link className="ink-button" to={signedIn ? "/dashboard" : "/login"}>{signedIn ? "Dashboard" : "Log in"}</Link>
    </BuilderHeader>
    <main className="mx-auto w-[90%] max-w-6xl flex-1">
      <div className="grid items-center gap-10 py-14 md:grid-cols-2 lg:gap-20 lg:py-24">
        <section>
          <h1 className="text-5xl font-semibold leading-[1.06] tracking-[-.05em] sm:text-6xl">Build your portfolio.</h1>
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
          <Link to="/preview/1" className="block focus-visible:outline-offset-[-3px]">
            <img src="/assets/og-image.jpeg" alt="View Soham Dutta’s portfolio" className="w-full"/>
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
            <span className="text-sm font-medium capitalize">Theme: {selected.replace('theme-', '')}</span>
            <div className="flex">
              {themes.map(theme => <button key={theme} aria-label={`Use ${theme.slice(6)} theme`} aria-pressed={selected === theme}
                onClick={() => setSelected(theme)} className="grid size-9 place-items-center rounded-full border border-transparent aria-pressed:border-foreground">
                <span className={`${theme} size-5 rounded-full bg-primary`}/>
              </button>)}
            </div>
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
    <footer className="mx-auto flex w-[90%] max-w-6xl flex-wrap gap-5 border-t py-7 text-sm text-muted-foreground">
      <span className="mr-auto">© {new Date().getFullYear()} Portfolio Builder</span>
      <Link to="/">Portfolio</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link>
      <a href="https://github.com/sohadutt">GitHub</a>
    </footer>
  </div>
}
