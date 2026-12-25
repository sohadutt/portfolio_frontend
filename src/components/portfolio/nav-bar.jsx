import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, Moon, Sun } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet'
import { hasAbout } from './sections'

export function NavBar({ data, theme, onToggleTheme, isDefaultPortfolio }) {
  const [active, setActive] = useState('')
  const info = data.personalInfo
  const resume = data.resumeUrl || info.resumeUrl || info.resume_url
  const picture = data.profilePicture || info.profilePicture || info.profile_picture
  const sections = {
    '#about': hasAbout(data),
    '#projects': isDefaultPortfolio || (data.projects.results || data.projects).length,
    '#experience': (data.experience.results || data.experience).length || data.featuredModules.length,
    '#components': data.showcaseCategories.length,
  }
  const links = data.navigationLinks.filter(link => link?.href && link.label &&
    (!Object.hasOwn(sections, link.href) || sections[link.href]))
  const compact = links.length > 6 || links.reduce((n, link) => n + link.label.length, 0) > 52
  useEffect(() => {
    const nodes = [...document.querySelectorAll('.folio main > section[id]')]
    let offsets = []
    let previous
    function update() {
      const index = offsets.findLastIndex(top => top <= window.scrollY + 110)
      if (index === previous) return
      previous = index
      setActive(index < 0 ? '' : `#${nodes[index].id}`)
    }
    const observer = new ResizeObserver(() => {
      offsets = nodes.map(node => node.getBoundingClientRect().top + window.scrollY)
      update()
    })
    nodes.forEach(node => observer.observe(node))
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [data])
  const items = links.map(({ href, label }, i) => (
    <a key={i} href={href} aria-current={href === active ? 'location' : undefined}>{label}</a>
  ))
  const action = resume && <a className="ink-button" href={resume} target="_blank" rel="noreferrer">
    Resume <ArrowUpRight size={16} />
  </a>
  return (
    <header className="folio-header">
      <div className="folio-width flex items-center justify-between gap-2 sm:gap-4">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          {picture && !isDefaultPortfolio ? <img className="size-9 rounded-full object-cover" src={picture} alt="" /> :
            <svg width="36" height="32" viewBox="0 0 36 32" className="shrink-0 fill-current" aria-hidden="true">
              <path d="M0 28 14 4h8L8 28zm12 0L26 4h8L20 28z"/><path fill="var(--mark)" d="m24 28 6-10 6 10z"/>
            </svg>}
          <span className="truncate">{info.name || 'Portfolio'}</span>
        </a>
        <nav aria-label="Portfolio" className={compact ? 'hidden' : 'hidden xl:flex'}>{items}</nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-4">
          <a href="/home" aria-label="Portfolio Builder" className="flex items-center gap-1 px-1 py-3 text-sm font-medium hover:text-primary">
            <span className="hidden sm:inline">Portfolio</span> Builder <ArrowUpRight size={15}/>
          </a>
          <button className="round-action" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
          <div className="hidden sm:block">{action}</div>
          <Sheet>
            <SheetTrigger aria-label="Open navigation" className={`p-2 ${compact ? '' : 'xl:hidden'}`}><Menu /></SheetTrigger>
            <SheetContent className="gap-5 overflow-y-auto p-7">
              <SheetTitle>Menu</SheetTitle>
              {items.map(item => <SheetClose key={item.key} asChild>{item}</SheetClose>)}
              {action}
              <a href="/home">Portfolio Builder</a>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
