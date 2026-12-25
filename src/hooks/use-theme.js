import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react'

export const ThemeContext = createContext(null)
export const useTheme = () => useContext(ThemeContext)

const STORAGE_KEY = 'portfolio-theme'
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'
const isThemeName = (theme) => theme === 'light' || theme === 'dark'

function getPreferredTheme() {
  if (typeof window === 'undefined') {
    return 'dark'
  }

  const savedTheme = window.localStorage.getItem(STORAGE_KEY)

  if (isThemeName(savedTheme)) {
    return savedTheme
  }

  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light'
}

export function useThemeState() {
  const [theme, setMode] = useState(getPreferredTheme)
  const setTheme = useCallback(next => {
    window.localStorage.setItem(STORAGE_KEY, next)
    setMode(next)
  }, [])
  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const mediaQuery = window.matchMedia(DARK_SCHEME_QUERY)

    function handleChange(event) {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY)
      if (!savedTheme) {
        setMode(event.matches ? 'dark' : 'light')
      }
    }

    mediaQuery.addEventListener('change', handleChange)

    function syncMode(event) {
      if (event.key === STORAGE_KEY || event.key === null) setMode(getPreferredTheme())
    }
    window.addEventListener('storage', syncMode)
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
      window.removeEventListener('storage', syncMode)
    }
  }, [])

  return {
    theme,
    mounted: true,
    setTheme,
    toggleTheme,
  }
}
