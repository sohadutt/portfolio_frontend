import { ArrowDownRight, Mail, MapPin } from 'lucide-react'
import { FaGithub, FaLinkedinIn } from 'react-icons/fa'
import snapshot from '@/helper/default-portfolio.json'

export function HeroSection({ data, isDefaultPortfolio }) {
  const { personalInfo: info, heroContent: hero, heroActions: actions } = data
  const standard = isDefaultPortfolio && hero.title === snapshot.heroContent.title
  const secondary = actions.secondary
  const github = info.github || (secondary.label === 'GitHub' && secondary.href)
  const showContact = !secondary.href || secondary.href === github
  return (
    <section className="intro folio-width" id="home">
      <div className="intro-copy">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {standard && data.sectionCopy.contact?.description?.startsWith('Available') && <span className="availability">Available for work</span>}
          {info.location && <span className="flex items-center gap-1.5"><MapPin size={15}/>{info.location}</span>}
        </div>
        <h1>{info.name || hero.eyebrow}<span>.</span></h1>
        <p className="role">{info.title || hero.title}</p>
        <p className="summary">{standard ? 'I build reliable backend systems, automate workflows, and craft intuitive interfaces with Django and React.' : hero.description || (info.title && hero.title)}</p>
        <div className="intro-actions flex flex-wrap items-center gap-3">
          {actions.primary.href && <a className="ink-button" href={actions.primary.href}>{actions.primary.label || 'Explore'} <ArrowDownRight size={18}/></a>}
          <a className="ink-button outline-action" href={showContact ? '#contact' : secondary.href}>
            {showContact ? <><Mail size={17}/> Get in touch</> : secondary.label || 'Learn more'}
          </a>
          {(github || info.linkedin) && <div className="socials">
            {github && <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer"><FaGithub size={21}/></a>}
            {info.linkedin && <a aria-label="LinkedIn" href={info.linkedin} target="_blank" rel="noreferrer"><FaLinkedinIn size={20}/></a>}
          </div>}
        </div>
      </div>
      <img className="landscape" src="/assets/ridges.webp" width="1440" height="1040" fetchPriority="high" alt="" />
    </section>
  )
}
