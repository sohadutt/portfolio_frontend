import { useRef, useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { SectionHeader } from './section-header'
import snapshot from '@/helper/default-portfolio.json'

const builder = {
  title: 'Portfolio Builder', eyebrow: 'Web app',
  description: 'The builder behind this portfolio lets you edit projects, experience, links and themes, then publish multiple versions of your portfolio.',
  stack: ['React', 'Vite', 'Dashboard CMS'], github: 'https://github.com/sohadutt/portfolio_backend',
  href: '/home', ctaLabel: 'Make your portfolio',
}

function Project({ project, index, isDefaultPortfolio }) {
  const art = project === builder ? 4 : snapshot.projects.findIndex(item => item.title === project.title)
  const cover = isDefaultPortfolio && art >= 0 ? art : [1,3][index % 2]
  const { title, eyebrow, description, stack, href, github, stat } = project
  return <article className="project">
    <Dialog>
      <DialogTrigger className="group block w-full text-left">
        <div className="cover">
          <img alt="" loading="lazy" width="900" height="510" src={project.imageUrl || `/assets/project-${cover}.webp`} />
        </div>
        <div className="flex items-start justify-between gap-3 pt-5">
          <div>
            <p className="overline mb-2">{eyebrow}</p>
            <h3>{title}</h3>
          </div>
          <span className="round-action"><Plus size={17}/></span>
        </div>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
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
  </article>
}

export function WorkSection({ data, isDefaultPortfolio }) {
  const rail = useRef(null)
  const [range, setRange] = useState([1, 1])
  const projects = [...(data.projects.results || data.projects)]
  if (isDefaultPortfolio) projects.push(builder)
  useEffect(() => {
    const el = rail.current
    if (!el || projects.length < 2) return
    const measure = () => {
      const step = el.children[1].offsetLeft - el.children[0].offsetLeft
      const first = 1 + Math.round(el.scrollLeft / step)
      const last = first + Math.round(el.clientWidth / step) - 1
      setRange(prev => prev[0] === first && prev[1] === last ? prev : [first, last])
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [projects.length])
  if (!projects.length) return null
  const copy = data.sectionCopy.projects || {}
  const standard = isDefaultPortfolio && copy.title === snapshot.sectionCopy.projects.title
  function move(direction) {
    const el = rail.current
    const step = el.children[1].offsetLeft - el.children[0].offsetLeft
    const end = el.scrollWidth - el.clientWidth
    const target = el.scrollLeft + step * direction
    el.scrollTo({ left: target < -1 ? end : el.scrollLeft >= end - 1 && direction > 0 ? 0 : target })
  }
  return <section id="projects" className="folio-width block-section">
    <div className="mb-7 flex items-end justify-between gap-3">
      <SectionHeader title={standard ? 'Selected projects' : copy.title || 'Projects'} eyebrow={!standard && copy.eyebrow} description={!standard && copy.description}/>
      {projects.length > 1 && <div className={`flex items-center gap-2 ${projects.length <= 3 ? 'lg:hidden' : ''} ${projects.length === 2 ? 'md:hidden' : ''}`}>
        <span aria-live="polite" className="mr-3 hidden font-mono text-xs text-muted-foreground sm:block">{range[0] === range[1] ? range[0] : `${range[0]}–${range[1]}`} / {projects.length}</span>
        <button className="round-action" aria-label="Previous project" onClick={() => move(-1)}><ArrowLeft size={18}/></button>
        <button className="round-action" aria-label="Next project" onClick={() => move(1)}><ArrowRight size={18}/></button>
      </div>}
    </div>
    <div className="project-rail" ref={rail}>
      {projects.map((project,i) => <Project key={i} project={project} index={i} isDefaultPortfolio={isDefaultPortfolio}/>)}
    </div>
  </section>
}
