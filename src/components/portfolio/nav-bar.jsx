import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Menu } from 'lucide-react'
import { DialogClose } from '@/components/ui/dialog'
import { ThemeToggle } from './theme-toggle'
import { BrandMark } from '../BrandMark'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet'
import { hasDestination } from './sections'

export function NavBar({ data, theme, onToggleTheme, isDefaultPortfolio, preview }) {
  const header = useRef(null)
  const [active, setActive] = useState('')
  const info = data.personalInfo
  const resume = data.resumeUrl || info.resumeUrl || info.resume_url
  const picture = data.profilePicture || info.profilePicture || info.profile_picture
  const [failedPicture, setFailedPicture] = useState(null)
  const links = data.navigationLinks.filter(link => link?.label && hasDestination(link.href, data, isDefaultPortfolio))
  const compact = links.length > 6 || links.reduce((n, link) => n + link.label.length, 0) > 52
  useEffect(() => {
    const nodes = [...header.current.parentElement.querySelectorAll('main > section[id]')]
    const scroller = header.current.closest('.draft-preview') || window
    const scrollTop = () => scroller === window ? window.scrollY : scroller.scrollTop
    let offsets = []
    let previous
    function update() {
      const index = offsets.findLastIndex(top => top <= scrollTop() + 110)
      if (index === previous) return
      previous = index
      setActive(index < 0 ? '' : `#${nodes[index].id}`)
    }
    const observer = new ResizeObserver(() => {
      offsets = nodes.map(node => node.getBoundingClientRect().top + scrollTop())
      update()
    })
    nodes.forEach(node => observer.observe(node))
    scroller.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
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
