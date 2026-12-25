import { SectionHeader } from './section-header'

export function ComponentShowcase({ data, onRelationChange }) {
  const copy = data.sectionCopy.components || {}
  if (!data.showcaseCategories.length) return null
  return <section id="components">
    <SectionHeader eyebrow={copy.eyebrow} title={copy.title || 'Skills'} description={copy.description}/>
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      {data.showcaseCategories.map((category,i) => <article key={i} className="rounded-2xl border p-6"
        onMouseEnter={() => onRelationChange(category.relation)} onMouseLeave={() => onRelationChange(null)}>
        <h3>{category.title}</h3><p>{category.preview}</p>
        <div className="tags mt-4">{category.items?.map((item,j) => <span key={j}>{item}</span>)}</div>
      </article>)}
    </div>
  </section>
}
