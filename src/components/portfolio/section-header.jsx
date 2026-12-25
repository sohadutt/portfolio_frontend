export function SectionHeader({ eyebrow, title, description }) {
  return <div className="section-heading">
    {eyebrow && <p className="overline">{eyebrow}</p>}
    <h2>{title}</h2>
    {description && <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{description}</p>}
  </div>
}
