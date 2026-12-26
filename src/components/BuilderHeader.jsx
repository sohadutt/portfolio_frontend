import { ThemeToggle } from "./portfolio/theme-toggle"
import { BrandMark } from "./BrandMark"
import { Link } from "react-router-dom"
import { useTheme } from "@/hooks/use-theme"

export function BuilderHeader({ children, leading }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="border-b bg-background">
      <div className="folio-width flex h-16 items-center gap-2 md:h-[72px]">
        {leading}
        <Link to="/home" className="flex items-center gap-2 text-sm font-semibold tracking-tight sm:text-lg">
          <BrandMark className="h-auto w-6 sm:w-8"/>
          Portfolio Builder
        </Link>
        <nav className="ml-auto flex items-center gap-2 sm:gap-4" aria-label="Account">
          <ThemeToggle theme={theme} onToggle={toggleTheme}/>
          {children}
        </nav>
      </div>
    </header>
  )
}
