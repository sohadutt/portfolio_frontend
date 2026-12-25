import { SectionHeader } from './section-header'
import { sectionCopy } from './sections'
import { createElement } from 'react'
import { resolveIcon } from '@/helper/functions'

export function ComponentShowcase({ data, onRelationChange, isDefaultPortfolio }) {
  const copy = sectionCopy(data, 'components', isDefaultPortfolio)
  if (!data.showcaseCategories.length) return null
  return <section id="components">
    <SectionHeader eyebrow={copy.eyebrow} title={copy.title || 'Skills'} description={copy.description}/>
    <div className="mt-8 grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))]">
      {data.showcaseCategories.map((category,i) => <article key={i} className="rounded-2xl border p-6"
        onMouseEnter={() => onRelationChange(category.relation)} onMouseLeave={() => onRelationChange(null)}>
        {createElement(resolveIcon(category.icon), { className: 'mb-4 size-6 text-primary' })}
        <h3>{category.title}</h3><p>{category.preview}</p>
        <div className="tags mt-4">{Array.isArray(category.items) && category.items.map((item,j) => <span key={j}>{item}</span>)}</div>
      </article>)}
    </div>
  </section>
}
