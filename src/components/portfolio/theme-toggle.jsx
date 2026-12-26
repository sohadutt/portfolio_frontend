import { Moon, Sun } from 'lucide-react'

export function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark'
  return (
    <button type="button" className="round-action" onClick={onToggle}
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>
      {dark ? <Sun size={18}/> : <Moon size={18}/>}
    </button>
  )
}
