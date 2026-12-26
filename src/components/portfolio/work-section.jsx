import { createElement, useRef, useState, useEffect } from 'react'
import { resolveIcon } from '@/helper/functions'
import { sectionCopy } from './sections'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { SectionHeader } from './section-header'
import snapshot from '@/helper/default-portfolio.json'

const builder = {
  title: 'Portfolio Builder', eyebrow: 'Web app',
  description: 'I built this app to edit and publish different versions of my portfolio.',
  stack: ['React', 'Vite', 'Dashboard CMS'], github: 'https://github.com/sohadutt/portfolio_backend',
  href: '/home', ctaLabel: 'Open builder',
}

function Project({ project, isDefaultPortfolio }) {
  const [failed, setFailed] = useState(null)
  const art = project === builder ? 4 : snapshot.projects.findIndex(item => item.title === project.title)
  const cover = project.imageUrl || project.image_url || (isDefaultPortfolio && art >= 0 ? `/assets/project-${art}.webp` : null)
  const { title, eyebrow, description, stack, href, github, stat } = project
  return <article className="project">
    <Dialog>
      <DialogTrigger className="group block w-full text-left">
        <div className="cover">
          {cover && failed !== cover ?
            <img alt="" loading="lazy" width="900" height="510" src={cover} onError={() => setFailed(cover)}/> :
            <div className="grid aspect-[900/510] place-items-center bg-primary/10 text-primary">
              {createElement(resolveIcon(project.icon || project.icon_name || 'FolderGit2'), {size: 44, strokeWidth: 1.4})}
            </div>}
        </div>
        <div className="flex items-start justify-between gap-3 pt-5">
          <div>
            <p className="overline mb-2">{eyebrow}</p>
            <h3>{title}</h3>
          </div>
          <span className="round-action"><Plus size={17}/></span>
        </div>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto wrap-anywhere sm:max-w-xl">
        <p className="overline">{eyebrow}</p>
        <DialogTitle className="text-2xl tracking-tight">{title}</DialogTitle>
        <DialogDescription className="text-base leading-relaxed">{description}</DialogDescription>
        {stat && <p className="font-medium">{stat}</p>}
        <div className="tags">{Array.isArray(stack) && stack.map(item => <span key={item}>{item}</span>)}</div>
        <div className="flex flex-wrap gap-4">
          {href && <a className="ink-button" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{project.ctaLabel || project.cta_label || 'Open project'} <ArrowUpRight size={16}/></a>}
          {github && <a className="ink-button outline-action" href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16}/></a>}
        </div>
      </DialogContent>
    </Dialog>
    {description && <p className="line-clamp-3 text-sm">{description}</p>}
    <div className="mt-auto flex flex-wrap gap-4 pt-2.5 text-sm font-medium">
      {href && <a className="inline-flex items-center gap-1 hover:text-primary" href={href}>{project.ctaLabel || project.cta_label || 'Open project'} <ArrowUpRight size={15}/></a>}
      {github && <a className="inline-flex items-center gap-1 hover:text-primary" href={github}>GitHub <ArrowUpRight size={15}/></a>}
    </div>
  </article>
}

export function WorkSection({ data, isDefaultPortfolio }) {
  const rail = useRef(null)
  const destination = useRef(null)
  const [range, setRange] = useState([1, 1])
  const projects = [...data.projects]
  if (isDefaultPortfolio) projects.push(builder)
  useEffect(() => {
    const el = rail.current
    if (!el || projects.length < 2) return
    const measure = () => {
      const step = el.children[1].offsetLeft - el.children[0].offsetLeft
      if (!step) return
      const visible = Math.max(1, Math.round(el.clientWidth / step))
      const first = 1 + Math.max(0, Math.min(projects.length - visible, Math.round(el.scrollLeft / step)))
      const last = Math.min(projects.length, first + visible - 1)
      setRange(prev => prev[0] === first && prev[1] === last ? prev : [first, last])
    }
    const reset = () => { destination.current = null }
    const observer = new ResizeObserver(() => { reset(); measure() })
    observer.observe(el)
    const interruptions = ['scrollend', 'pointerdown', 'wheel', 'keydown']
    interruptions.forEach(type => el.addEventListener(type, reset, { passive: true }))
    el.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      interruptions.forEach(type => el.removeEventListener(type, reset))
      el.removeEventListener('scroll', measure)
    }
  }, [projects.length])
  if (!projects.length) return null
  const copy = sectionCopy(data, 'projects', isDefaultPortfolio)
  function move(direction) {
    const el = rail.current
    const step = el.children[1].offsetLeft - el.children[0].offsetLeft
    if (!step) return
    // Count rapid clicks from the intended card, even mid-animation.
    const count = 1 + Math.round((el.scrollWidth - el.clientWidth) / step)
    const current = destination.current ?? Math.round(el.scrollLeft / step)
    const next = (current + direction + count) % count
    destination.current = next
    el.scrollTo({ left: el.children[next].offsetLeft })
  }
  return <section id="projects" className="folio-width block-section">
    <div className="mb-7 flex items-center justify-between gap-3">
      <SectionHeader title={copy.title || 'Projects'} eyebrow={copy.eyebrow} description={copy.description}/>
      {projects.length > 1 && <div className={`flex items-center gap-2 ${projects.length <= 3 ? 'lg:hidden' : ''} ${projects.length === 2 ? 'md:hidden' : ''}`}>
        <span aria-live="polite" aria-atomic="true" className="mr-1 whitespace-nowrap font-mono text-xs text-muted-foreground max-[360px]:sr-only sm:mr-3">{range[0] === range[1] ? range[0] : `${range[0]}–${range[1]}`} / {projects.length}</span>
        <button className="round-action" aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft size={18}/></button>
        <button className="round-action" aria-label="Next project" onClick={() => move(1)}><ArrowRight size={18}/></button>
      </div>}
    </div>
    <div className="project-rail" ref={rail} role="region" aria-label={copy.title || 'Projects'}>
      {projects.map((project,i) => <Project key={i} project={project} isDefaultPortfolio={isDefaultPortfolio}/>)}
    </div>
  </section>
}
