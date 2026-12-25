import { SectionHeader } from './section-header'

export function AboutSection({ data }) {
  const { aboutContent: about, heroContent: hero, personalInfo: info, heroFocus: focus } = data
  const badges = [...data.heroBadges, ...data.statusPills]
  if (!about.title && !about.description && !data.skillGroups.length && !focus.areas.length && !data.heroHighlights.length && !badges.length && !data.heroMetrics.length) return null
  return <section id="about" className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
    <div>
      <SectionHeader eyebrow={data.sectionCopy.about?.eyebrow || 'About'} title={about.title || info.name} description={about.description}/>
      <details className="mt-6 border-t pt-5">
        <summary>{focus.eyebrow || 'More about me'}</summary>
        {hero.eyebrow !== info.name && <p className="overline">{hero.eyebrow}</p>}
        <p>{hero.title}</p>
        <p>{hero.description}</p>
        <p>{info.subtitle}</p>
        <div className="tags my-4">{badges.map(({label},i) => <span key={i}>{label}</span>)}</div>
        <h3>{focus.title}</h3>
        {focus.areas.map(({label,value},i) => <div className="my-4" key={i}>
          <div className="flex justify-between text-sm">{label} <span>{value}%</span></div>
          <progress className="w-full accent-primary" max="100" value={value} aria-label={label}/>
        </div>)}
        {data.heroHighlights.map((item,i) => <p key={i}><strong>{item.title}</strong> {item.description}</p>)}
        {data.heroMetrics.map((item,i) => <p key={i}><strong>{item.value}</strong> {item.label}</p>)}
      </details>
    </div>
    <div className="grid gap-7">
      {data.skillGroups.map((group,i) => <article key={i}>
        <h3>{group.title}</h3><p>{group.description}</p>
        <div className="tags">{group.items?.map((item,j) => <span key={j}>{item}</span>)}</div>
      </article>)}
    </div>
  </section>
}
