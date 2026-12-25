import { SectionHeader } from './section-header'
import { hasAbout, hasDetails } from './sections'
import snapshot from '@/helper/default-portfolio.json'

export function AboutSection({ data, isDefaultPortfolio }) {
  const { aboutContent: about, personalInfo: info, heroFocus: focus } = data
  const badges = [...data.heroBadges, ...data.statusPills]
  if (!hasAbout(data)) return null
  const sample = isDefaultPortfolio && about.title === snapshot.aboutContent.title
  return <section id="about" className={`grid items-start gap-10 ${data.skillGroups.length ? 'lg:grid-cols-2 lg:gap-16' : ''}`}>
    <div>
      <SectionHeader eyebrow={data.sectionCopy.about?.eyebrow} title={sample ? 'About' : about.title || 'About'}
        description={sample && about.description === snapshot.aboutContent.description ? 'At Imagine.io, I work on tools for managing configuration changes. Before that, I built React interfaces at Board & Benchers.' : about.description}/>
      {hasDetails(data) && <details className="mt-6 border-t pt-5">
        <summary>{focus.eyebrow || 'More about me'}</summary>
        <p>{info.subtitle}</p>
        <div className="tags my-4">{badges.map(({label},i) => <span key={i}>{label}</span>)}</div>
        <h3>{focus.title}</h3>
        {focus.areas.map(({label,value},i) => <div className="my-4" key={i}>
          <div className="flex justify-between text-sm">{label} <span>{value}%</span></div>
          <progress className="w-full accent-primary" max="100" value={value} aria-label={label}/>
        </div>)}
        {data.heroHighlights.map((item,i) => <p key={i}><strong>{item.title}</strong> {item.description}</p>)}
        {data.heroMetrics.map((item,i) => <p key={i}><strong>{item.value}</strong> {item.label}</p>)}
      </details>}
    </div>
    {data.skillGroups.length > 0 && <div className="grid gap-7">
      {data.skillGroups.map((group,i) => <article key={i}>
        <h3>{group.title}</h3><p>{group.description}</p>
        <div className="tags">{Array.isArray(group.items) && group.items.map((item,j) => <span key={j}>{item}</span>)}</div>
      </article>)}
    </div>}
  </section>
}
