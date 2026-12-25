import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, Moon, Sun } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet'

export function NavBar({ data, theme, onToggleTheme, isDefaultPortfolio }) {
  const [active, setActive] = useState('')
  const info = data.personalInfo
  const resume = data.resumeUrl || info.resumeUrl || info.resume_url
  const picture = data.profilePicture || info.profilePicture || info.profile_picture
  const links = data.navigationLinks.filter(link => link.href && link.label)
  useEffect(() => {
    const sections = [...document.querySelectorAll('.folio main > section[id]')]
    function update() {
      const current = sections.filter(node => node.getBoundingClientRect().top <= 145).pop()
      setActive(current ? `#${current.id}` : '')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [data])
  const items = links.map(({ href, label }, i) => (
    <a key={i} href={href} aria-current={href === active ? 'location' : undefined}>{label}</a>
  ))
  const action = <a className="ink-button" href={resume || '/home'} target={resume ? '_blank' : undefined} rel="noreferrer">
    {resume ? 'Resume' : 'Portfolio builder'} <ArrowUpRight size={16} />
  </a>
  return (
    <header className="folio-header">
      <div className="folio-width flex items-center justify-between gap-4">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          {picture && !isDefaultPortfolio ? <img className="size-9 rounded-full object-cover" src={picture} alt="" /> :
            <svg width="36" height="32" viewBox="0 0 36 32" className="shrink-0 fill-current" aria-hidden="true">
              <path d="M0 28 14 4h8L8 28zm12 0L26 4h8L20 28z"/><path fill="var(--mark)" d="m24 28 6-10 6 10z"/>
            </svg>}
          <span className="truncate">{info.name || 'Portfolio'}</span>
        </a>
        <nav aria-label="Portfolio" className={items.length > 6 ? 'hidden' : 'hidden lg:flex'}>{items}</nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button className="round-action" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
          <div className="hidden sm:block">{action}</div>
          <Sheet>
            <SheetTrigger aria-label="Open navigation" className={`p-2 ${items.length <= 6 ? 'lg:hidden' : ''}`}><Menu /></SheetTrigger>
            <SheetContent className="gap-5 overflow-y-auto p-7">
              <SheetTitle>Menu</SheetTitle>
              {items.map(item => <SheetClose key={item.key} asChild>{item}</SheetClose>)}
              {action}
              {resume && <a href="/home">Make your portfolio</a>}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
