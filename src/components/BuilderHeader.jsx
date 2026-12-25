import { BriefcaseBusiness, Moon, Sun } from "lucide-react"
import { Link } from "react-router-dom"
import { useTheme } from "@/hooks/use-theme"

export function BuilderHeader({ children, leading }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 w-[92%] max-w-6xl items-center gap-2">
        {leading}
        <Link to="/home" className="flex items-center gap-2 text-sm font-semibold tracking-tight sm:text-lg">
          <BriefcaseBusiness size={21} className="text-primary"/> Portfolio Builder
        </Link>
        <nav className="ml-auto flex items-center gap-2 sm:gap-4" aria-label="Account">
          <button className="round-action" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}
          </button>
          {children}
        </nav>
      </div>
    </header>
  )
}
