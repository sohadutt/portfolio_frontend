import { Check } from "lucide-react"
import { THEME_MAP } from "@/helper/functions"
import { useTheme } from "@/hooks/use-theme"

export function PalettePicker({ value, onChange, disabled }) {
  const { theme } = useTheme()
  return (
    <div role="group" aria-label="Color theme" className="flex gap-1">
      {Object.entries(THEME_MAP).map(([mode, palette]) => {
        const name = palette.slice(6)
        const selected = palette === value
        return (
          <button type="button" key={palette} title={name[0].toUpperCase() + name.slice(1)}
            aria-label={`Use ${name} theme`} aria-pressed={selected} disabled={disabled}
            onClick={() => onChange(palette, Number(mode))}
            className="grid size-9 place-items-center rounded-full border border-transparent transition-colors hover:border-muted-foreground aria-pressed:border-foreground">
            <span className={`${palette} ${theme} grid size-6 place-items-center rounded-full bg-primary text-primary-foreground`}>
              {selected && <Check size={15} strokeWidth={3}/>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
