import { useLayoutEffect } from "react"
import { useTheme } from "./use-theme"
import { THEME_MAP } from "@/helper/functions"

const palettes = Object.values(THEME_MAP)

export function savedPalette() {
  const saved = localStorage.getItem("theme")
  return palettes.includes(saved) ? saved : THEME_MAP[0]
}

function applyPalette(palette) {
  const root = document.documentElement
  root.classList.remove(...palettes)
  root.classList.add(palette)
}

// Public pages and unsaved previews only borrow the document palette.
export function usePalette(palette, persist = false) {
  const { theme } = useTheme()
  useLayoutEffect(() => {
    // Change foregrounds and backgrounds together, including portaled menus.
    const root = document.documentElement
    root.dataset.changingTheme = ""
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => { delete root.dataset.changingTheme })
    })
    return () => {
      cancelAnimationFrame(frame)
      delete root.dataset.changingTheme
    }
  }, [palette, theme])
  useLayoutEffect(() => {
    const selected = palettes.includes(palette) ? palette : savedPalette()
    if (persist) localStorage.setItem("theme", selected)
    applyPalette(selected)
    return () => applyPalette(savedPalette())
  }, [palette, persist])
}
