import { SectionHeader } from './section-header'
import { sectionCopy } from './sections'

export function ExperienceSection({ data, activeHover, onRelationChange, isDefaultPortfolio }) {
  const jobs = data.experience.results || data.experience
  const copy = sectionCopy(data, 'experience', isDefaultPortfolio)
  if (!jobs.length && !data.featuredModules.length) return null
  return <section id="experience">
    <SectionHeader eyebrow={copy.eyebrow} title={copy.title || 'Experience'} description={copy.description}/>
    <div className={`mt-9 grid gap-10 ${jobs.length && data.featuredModules.length ? 'lg:grid-cols-[1.35fr_1fr]' : 'max-w-3xl'}`}>
      {jobs.length > 0 && <div className="grid content-start gap-8">
        {jobs.map((job,i) => {
          const tags = job.relatedComponents || job.related_components || []
          return <article key={i} onMouseEnter={() => onRelationChange(job.relation)} onMouseLeave={() => onRelationChange(null)}>
            <p className="overline mb-2">{job.period}</p>
            <h3>{job.title}</h3><p className="font-medium">{job.company}</p><p>{job.summary}</p>
            {!!(job.highlights?.length || tags.length) && <details>
              <summary>Highlights</summary>
              <ul className="mb-3 list-disc space-y-2 pl-5 text-muted-foreground">{job.highlights?.map((line,j) => <li key={j}>{line}</li>)}</ul>
              <div className="tags">{tags.map((tag,j) => <span key={j}>{tag}</span>)}</div>
            </details>}
          </article>
        })}
      </div>}
      {data.featuredModules.length > 0 && <div>{data.featuredModules.map((item,i) => <details key={i} className={`border-t py-5 ${activeHover && activeHover === item.relation ? 'text-primary' : ''}`}>
        <summary>{item.title}</summary><p>{item.body}</p><p>{item.details}</p>
      </details>)}</div>}
    </div>
  </section>
}
