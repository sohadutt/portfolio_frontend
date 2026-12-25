import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  ArrowRight,
  BadgeCheck,
  Brush,
  ExternalLink,
  Layers3,

  LockKeyhole,
  Moon,
  Palette,
  Sparkles,
  Sun,

  Zap,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { THEME_MAP } from "@/helper/functions"

const builderFeatures = [
  {
    icon: Brush,
    title: "Theme-first editor",
    text: "Shape colors, sections, projects, and profile details from one focused workspace.",
  },
  {
    icon: Layers3,
    title: "Reusable sections",
    text: "Build a portfolio with modular hero, work, experience, component, and contact blocks.",
  },
  {
    icon: LockKeyhole,
    title: "Private dashboard",
    text: "Sign in, manage your data, and publish only the portfolio pages you want to share.",
  },
]

const builderSteps = [
  "Add your profile, links, and headline.",
  "Drop in projects, experience, skills, and contact sections.",
  "Pick a theme, publish the page, and share it anywhere.",
]

const footerLinks = [
  { label: "Default portfolio", href: "/" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "GitHub", href: "https://github.com/sohadutt", external: true },
]

const themeOptions = [
  { label: "Ocean", value: "theme-ocean", swatch: "bg-sky-500" },
  { label: "Forest", value: "theme-forest", swatch: "bg-emerald-500" },
  { label: "Desert", value: "theme-desert", swatch: "bg-amber-500" },
  { label: "Space", value: "theme-space", swatch: "bg-violet-500" },
  { label: "Sunset", value: "theme-sunset", swatch: "bg-rose-500" },
]

const colorModeKey = "portfolio-theme"
const builderThemeKey = "theme"

export default function HomePage() {
  const [selectedTheme, setSelectedTheme] = useState(() => {
    if (typeof window === "undefined") return "theme-ocean"
    return localStorage.getItem(builderThemeKey) || "theme-ocean"
  })
  const [colorMode, setColorMode] = useState(() => {
    if (typeof window === "undefined") return "dark"
    return localStorage.getItem(colorModeKey) || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  })

  useEffect(() => {
    document.title = "Portfolio Builder"

    const root = document.documentElement
    Object.values(THEME_MAP).forEach((theme) => root.classList.remove(theme))
    root.classList.add(selectedTheme)
    root.classList.toggle("dark", colorMode === "dark")
    root.style.colorScheme = colorMode
    localStorage.setItem(builderThemeKey, selectedTheme)
    localStorage.setItem(colorModeKey, colorMode)
  }, [colorMode, selectedTheme])

  return (
    <div className="cinematic-ambient min-h-screen overflow-x-clip text-foreground">
      <div className="relative min-h-screen">
        <div className="absolute inset-x-0 top-0 h-px bg-border/20" />
        
        {/* Cinematic Ambient Glows - Added overflow-hidden to prevent corner bleed */}
        <div className="pointer-events-none absolute -left-40 top-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-1/4 h-[500px] w-[500px] rounded-full bg-accent/5 blur-[120px]" />

        <header data-home-nav className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:flex-nowrap sm:px-6 sm:py-5 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-80">
            <span className="cinematic-panel flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10">
              <Sparkles className="size-4 text-primary sm:size-5" />
            </span>
            <span className="truncate text-sm font-medium tracking-wide sm:text-base">MyPortfolio</span>
          </Link>

          <nav className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <div className="cinematic-panel hidden items-center gap-1 rounded-full p-1 md:flex">
              <span className="flex size-8 items-center justify-center text-muted-foreground/70">
                <Palette className="size-4" />
              </span>
              {themeOptions.map((theme) => (
                <button
                  key={theme.value}
                  type="button"
                  aria-label={`Use ${theme.label} theme`}
                  onClick={() => setSelectedTheme(theme.value)}
                  className={`flex size-8 items-center justify-center rounded-full transition-all duration-300 hover:bg-card/60 ${
                    selectedTheme === theme.value ? "bg-card border border-border/50 shadow-sm" : ""
                  }`}
                >
                  <span className={`size-3.5 rounded-full ${theme.swatch}`} />
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setColorMode((current) => (current === "dark" ? "light" : "dark"))}
              className="cinematic-panel size-9 rounded-full border-transparent shadow-none sm:size-10 hover:border-border/50 hover:bg-card/40"
              aria-label="Toggle light and dark theme"
            >
              {colorMode === "dark" ? <Moon className="size-4 text-foreground/80" /> : <Sun className="size-4 text-foreground/80" />}
            </Button>

            <Button asChild variant="ghost" className="h-9 rounded-full px-4 text-xs font-medium sm:h-10 sm:px-5 sm:text-sm hover:bg-primary/10 hover:text-primary transition-colors duration-300">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild className="h-9 rounded-full px-5 text-xs shadow-none sm:h-10 sm:px-6 sm:text-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_0_color-mix(in_oklch,var(--primary)_40%,transparent)]">
              <Link to="/login?mode=signup&source=portfolio-builder">
                <span className="sm:hidden">Join</span>
                <span className="hidden sm:inline">Sign up</span>
              </Link>
            </Button>
          </nav>
        </header>

        <main className="relative z-10 mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-7xl flex-col justify-center gap-10 px-4 pb-12 pt-6 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-8 lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8">
          <section className="max-w-3xl text-left">
            <div data-home-kicker className="cinematic-panel mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground sm:mb-8">
              <Zap className="size-3.5 text-primary" />
              <span className="truncate uppercase tracking-wider text-primary">
                Portfolio builder
              </span>
            </div>

            <h1 data-home-title className="max-w-4xl text-5xl font-medium leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Give your work a home.
            </h1>

            <p data-home-copy className="mt-6 max-w-2xl text-base font-light leading-relaxed text-muted-foreground sm:mt-8 sm:text-xl sm:leading-8">
              Bring your projects, skills and experience together on a page you can update anytime.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button data-home-cta asChild size="lg" className="h-14 w-full rounded-full px-8 text-base font-medium shadow-none sm:w-auto transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_0_color-mix(in_oklch,var(--primary)_40%,transparent)]">
                <Link to="/login?mode=signup&source=portfolio-builder">
                  Make your portfolio
                  <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
              <Button data-home-cta asChild variant="outline" size="lg" className="h-14 w-full rounded-full border-border/50 bg-card/30 backdrop-blur-sm px-8 text-base font-medium sm:w-auto transition-all duration-300 hover:bg-card/60 hover:text-primary hover:border-primary/30">
                <Link to="/preview/1">View demo</Link>
              </Button>
            </div>

            <div className="mt-10 grid max-w-xl gap-4 text-sm font-medium min-[420px]:grid-cols-3 sm:mt-12">
              {["Fast setup", "Theme aware", "Share ready"].map((item) => (
                <div key={item} data-home-cta className="flex items-center gap-2.5 text-muted-foreground">
                  <BadgeCheck className="size-4.5 text-primary" />
                  <span className="tracking-wide">{item}</span>
                </div>
              ))}
            </div>

          </section>
          <section className="min-w-0">
            <Link to="/preview/1" className="block overflow-hidden rounded-2xl border shadow-xl transition-transform hover:-translate-y-1">
              <img src="/assets/og-image.jpeg" alt="Preview Soham Dutta’s portfolio" className="w-full" />
            </Link>
            <ol className="mt-8 grid gap-3 text-sm text-muted-foreground">
              {builderSteps.map((step,i) => <li key={step} className="flex gap-3"><span className="font-mono text-primary">0{i+1}</span>{step}</li>)}
            </ol>
          </section>
        </main>
      </div>

      <section className="relative z-10 border-y border-border/30 bg-background/50 py-16 backdrop-blur-xl sm:py-24">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
          {builderFeatures.map((feature) => {
            const Icon = feature.icon

            return (
              <article key={feature.title} data-home-feature className="cinematic-panel cinematic-panel-hover overflow-hidden rounded-[2rem] p-6 sm:p-8">
                <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary sm:mb-6 sm:size-14">
                  <Icon className="size-6" />
                </div>
                <h2 className="text-xl font-medium tracking-tight text-foreground">{feature.title}</h2>
                <p className="mt-3 text-base font-light leading-relaxed text-muted-foreground">{feature.text}</p>
              </article>
            )
          })}
        </div>
      </section>

      <footer className="relative z-10 bg-background/80 px-4 py-10 backdrop-blur-lg sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-md">
            <Link to="/" className="inline-flex items-center gap-3 transition-opacity hover:opacity-80">
              <span className="cinematic-panel flex size-10 items-center justify-center rounded-xl">
                <Sparkles className="size-5 text-primary" />
              </span>
              <span className="text-lg font-medium tracking-wide">MyPortfolio</span>
            </Link>
            <p className="mt-4 text-sm font-light leading-relaxed text-muted-foreground">
              Build a themed portfolio, manage it from your dashboard, and share a polished public page.
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:items-end">
            <div className="grid w-full grid-cols-2 gap-3 min-[480px]:flex min-[480px]:flex-wrap min-[480px]:gap-4 sm:w-auto">
              {footerLinks.map((link) => (
                <Button key={link.label} asChild variant="outline" size="sm" className="w-full rounded-full border-border/50 bg-card/30 font-medium tracking-wide shadow-none min-[480px]:w-auto transition-colors hover:bg-card/60 hover:text-primary">
                  <a
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                    {link.external && <ExternalLink className="ml-1.5 size-3.5" />}
                  </a>
                </Button>
              ))}
            </div>
            <p className="text-sm font-light tracking-wide text-muted-foreground sm:text-right">
              © {new Date().getFullYear()} Portfolio Builder. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}