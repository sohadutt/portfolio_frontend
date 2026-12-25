import snapshot from '@/helper/default-portfolio.json'

export function hasDetails(data) {
  return Boolean(data.heroFocus.title || data.heroFocus.areas.length || data.heroHighlights.length ||
    data.heroMetrics.length || data.heroBadges.length || data.statusPills.length || data.personalInfo.subtitle)
}

export function hasAbout(data) {
  return Boolean(data.aboutContent.title || data.aboutContent.description || data.skillGroups.length || hasDetails(data))
}

export function hasDestination(href, data, isDefaultPortfolio) {
  if (!href) return false
  switch (href) {
    case '#about': return hasAbout(data)
    case '#projects': return isDefaultPortfolio || data.projects.length > 0
    case '#experience': return data.experience.length > 0 || data.featuredModules.length > 0
    case '#components': return data.showcaseCategories.length > 0
    default: return true
  }
}

// Only shorten unchanged sample copy. Edits and shared portfolios take precedence.
export function sectionCopy(data, section, isDefaultPortfolio) {
  const copy = data.sectionCopy[section] || {}
  const sample = snapshot.sectionCopy[section]
  if (!isDefaultPortfolio || copy.title !== sample.title) return copy
  const titles = { projects: 'Projects', experience: 'Experience', components: 'Skills', contact: 'Contact' }
  return {
    title: titles[section],
    eyebrow: copy.eyebrow !== sample.eyebrow ? copy.eyebrow : undefined,
    description: copy.description !== sample.description ? copy.description : undefined,
  }
}
