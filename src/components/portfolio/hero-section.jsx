import { ArrowDownRight, Mail, MapPin } from 'lucide-react'
import { FaGithub, FaLinkedinIn } from 'react-icons/fa'
import snapshot from '@/helper/default-portfolio.json'

export function HeroSection({ data, isDefaultPortfolio }) {
  const { personalInfo: info, heroContent: hero, heroActions: actions } = data
  const standard = isDefaultPortfolio && hero.title === snapshot.heroContent.title && hero.description === snapshot.heroContent.description
  const secondary = actions.secondary
  const github = info.github || (secondary.label === 'GitHub' && secondary.href)
  const showContact = !secondary.href || (secondary.href === github && secondary.label === 'GitHub')
  const name = info.name || hero.eyebrow || hero.title || 'Portfolio'
  const role = standard ? info.title : hero.title || info.title
  const primary = actions.primary
  const hasProjects = isDefaultPortfolio || (data.projects.results || data.projects).length > 0
  return (
    <section className="intro folio-width" id="home">
      <div className="intro-copy">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {standard && data.sectionCopy.contact?.description?.startsWith('Available') && <span className="availability">Available for work</span>}
          {info.location && <span className="flex items-center gap-1.5"><MapPin size={15}/>{info.location}</span>}
        </div>
        {!standard && hero.eyebrow && hero.eyebrow !== name && <p className="mt-4 text-primary">{hero.eyebrow}</p>}
        <h1>{name}{isDefaultPortfolio && <span>.</span>}</h1>
        {role && role !== name && <p className="role">{role}</p>}
        {!standard && info.title && info.title !== role && <p className="mt-2 font-medium">{info.title}</p>}
        {(standard || hero.description) && <p className="summary">{standard ? 'I build web apps with Django and React and automate configuration work with Python.' : hero.description}</p>}
        <div className="intro-actions flex flex-wrap items-center gap-3">
          {primary.href && (primary.href !== '#projects' || hasProjects) && <a className="ink-button" href={primary.href}>{primary.label || 'Explore'} <ArrowDownRight size={18}/></a>}
          {(!showContact || primary.href !== '#contact') &&
          <a className="ink-button outline-action" href={showContact ? '#contact' : secondary.href}>
            {showContact ? <><Mail size={17}/> Get in touch</> : secondary.label || 'Learn more'}
          </a>}
          {(github || info.linkedin) && <div className="socials">
            {github && <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer"><FaGithub size={21}/></a>}
            {info.linkedin && <a aria-label="LinkedIn" href={info.linkedin} target="_blank" rel="noreferrer"><FaLinkedinIn size={20}/></a>}
          </div>}
        </div>
      </div>
      {isDefaultPortfolio && <img className="landscape" src="/assets/ridges.webp" width="1440" height="1040" fetchPriority="high" alt="" />}
    </section>
  )
}
