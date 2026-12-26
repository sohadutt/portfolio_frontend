import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Menu } from 'lucide-react'
import { DialogClose } from '@/components/ui/dialog'
import { ThemeToggle } from './theme-toggle'
import { BrandMark } from '../BrandMark'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet'
import { hasDestination } from './sections'
import snapshot from '@/helper/default-portfolio.json'

export function NavBar({ data, theme, onToggleTheme, isDefaultPortfolio, preview }) {
  const header = useRef(null)
  const [active, setActive] = useState('')
  const info = data.personalInfo
  const resume = data.resumeUrl || info.resumeUrl || info.resume_url
  const picture = data.profilePicture || info.profilePicture || info.profile_picture
  const [failedPicture, setFailedPicture] = useState(null)
  const links = data.navigationLinks.filter(link => link?.label && hasDestination(link.href, data, isDefaultPortfolio))
  // Match the sample page's reading order while preserving custom menus.
  if (isDefaultPortfolio && links.length === snapshot.navigationLinks.length &&
    links.every((link, i) => link.href === snapshot.navigationLinks[i].href)) {
    [links[0], links[1]] = [links[1], links[0]]
  }
  const compact = links.length > 6 || links.reduce((n, link) => n + link.label.length, 0) > 52
  useEffect(() => {
    const bar = header.current
    const nodes = [...bar.parentElement.querySelectorAll('main > section[id]')]
    const previewPane = bar.closest('.draft-preview')
    const scroller = previewPane || window
    const viewport = previewPane || document.scrollingElement
    let previous
    function update() {
      // A short final section may never reach the header.
      const atEnd = viewport.scrollTop > 0 && viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1
      const edge = bar.getBoundingClientRect().bottom + Math.min(96, viewport.clientHeight * .12)
      const current = atEnd ? nodes.at(-1) : nodes.findLast(node => node.getBoundingClientRect().top <= edge)
      if (current === previous) return
      previous = current
      setActive(current ? `#${current.id}` : '')
    }
    const observer = new ResizeObserver(update)
    nodes.forEach(node => observer.observe(node))
    observer.observe(bar)
    window.addEventListener('resize', update)
    scroller.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      scroller.removeEventListener('scroll', update)
    }
  }, [data])
  const items = links.map(({ href, label }, i) => (
    <a key={i} href={href} aria-current={href === active ? 'location' : undefined}>{label}</a>
  ))
  const action = resume && <a className="ink-button" href={resume} target="_blank" rel="noreferrer">
    Resume <ArrowUpRight size={16} />
  </a>
  return (
    <header ref={header} className="folio-header">
      <div className="folio-width flex items-center justify-between gap-2 sm:gap-4">
        <a href="#top" className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          {picture && picture !== failedPicture && !isDefaultPortfolio ?
            <img className="size-9 rounded-full object-cover" src={picture} alt="" onError={() => setFailedPicture(picture)}/> :
            <BrandMark className="shrink-0"/>}
          <span className="truncate">{info.name || 'Portfolio'}</span>
        </a>
        <nav aria-label="Portfolio" className={compact ? 'hidden' : 'hidden xl:flex'}>{items}</nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-4">
          {preview ? <DialogClose className="flex items-center gap-1 py-3 text-sm font-medium hover:text-primary">
            <ArrowLeft size={16}/> Back to editor
          </DialogClose> : <a href="/home" aria-label="Portfolio Builder" className="flex items-center gap-1 px-1 py-3 text-sm font-medium hover:text-primary">
            <span className="hidden sm:inline">Portfolio</span> Builder <ArrowUpRight size={15}/>
          </a>}
          <ThemeToggle theme={theme} onToggle={onToggleTheme}/>
          <div className="hidden sm:block">{action}</div>
          <Sheet>
            <SheetTrigger aria-label="Open navigation" className={`p-2.5 rounded-full hover:bg-accent ${compact ? '' : 'xl:hidden'}`}><Menu /></SheetTrigger>
            <SheetContent className="gap-5 overflow-y-auto overscroll-contain p-6" aria-describedby={undefined}>
              <SheetTitle>Menu</SheetTitle>
              <nav aria-label="Portfolio" className="folio-menu grid gap-1">
                {items.map(item => <SheetClose key={item.key} asChild>{item}</SheetClose>)}
              </nav>
              {action}
              <a href="/home">Portfolio Builder</a>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
