import { useState } from "react"
import { useTheme } from "@/hooks/use-theme"
import { NavBar } from "@/components/portfolio/nav-bar"
import { HeroSection } from "@/components/portfolio/hero-section"
import { AboutSection } from "@/components/portfolio/about-section"
import { WorkSection } from "@/components/portfolio/work-section"
import { ExperienceSection } from "@/components/portfolio/experience-section"
import { ComponentShowcase } from "@/components/portfolio/component-showcase"
import { ContactSection } from "@/components/portfolio/contact-section"
import { Footer } from "@/components/portfolio/footer"

export function PortfolioPage({ data, isDefaultPortfolio = false, preview = false }) {
  const { theme, toggleTheme } = useTheme()
  const [activeHover, setActiveHover] = useState(null)
  const props = { data, isDefaultPortfolio, preview }
  const relations = { activeHover, onRelationChange: setActiveHover }
  return (
    <div className={`folio ${isDefaultPortfolio ? 'personal' : ''}`} id="top"
      onClick={preview ? handlePreviewLink : undefined}>
      <NavBar {...props} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection {...props} />
        <WorkSection {...props} />
        <AboutSection {...props} />
        <ExperienceSection {...props} {...relations} />
        <ComponentShowcase {...props} {...relations} />
        <ContactSection {...props} />
      </main>
      <Footer data={data} />
    </div>
  )
}

// Keep section links inside the preview and other links out of the editor tab.
function handlePreviewLink(event) {
  const link = event.target.closest('a[href]')
  if (!link || event.defaultPrevented) return
  const href = link.getAttribute('href')
  if (href.startsWith('#')) {
    event.preventDefault()
    document.getElementById(href.slice(1) || 'top')?.scrollIntoView()
  } else {
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
  }
}
