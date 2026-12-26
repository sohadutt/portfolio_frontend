import { createElement, useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  FolderKanban,
  Globe,
  LayoutTemplate,
  Link2,
  Mail,
  Loader2,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  User,
  Eye
} from "lucide-react"
import { toast } from "sonner"

import { 
  createNewPortfolio, 
  fetchDashboardPortfolios, 
  fetchPortfolioAuthenticated, 
  updatePortfolio, 
  resolveIcon,
  uploadResumeFile 
} from "@/helper/functions"
import { initialFormState, templates } from "@/helper/dummy-portfolio" 
import { LucideIconPicker } from "@/components/dashboard/LucideIconPicker"
import { DashboardLoading } from "./PageHeading"
import "@/style/editor.css"
import { PortfolioPage } from "@/components/portfolio/PortfolioPage"
import { hasDestination } from "@/components/portfolio/sections"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

const inputClass = "h-11 px-4 text-base shadow-none"
const textareaClass = "px-4 py-3 text-base shadow-none"

function joinList(list) {
  if (typeof list === "string") return list;
  return Array.isArray(list) ? list.join(", ") : "";
}

function parseList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function portfolioPayload(formData) {
  return {
    is_enabled: formData.isEnabled,
    new_order_index: formData.orderIndex,
    personalInfo: formData.personalInfo,
    heroContent: formData.heroContent,
    heroActions: formData.heroActions,
    heroFocus: formData.heroFocus,
    heroBadges: formData.heroBadges,
    heroHighlights: formData.heroHighlights,
    aboutContent: formData.aboutContent,
    sectionCopy: formData.sectionCopy,
    pageCopy: formData.pageCopy,
    navigationLinks: formData.navigationLinks,
    heroMetrics: formData.heroMetrics,
    skillGroups: formData.skillGroups.map(group => ({
      ...group,
      items: parseList(group.items)
    })),
    projects: formData.projects.map(p => ({
      ...p,
      stack: parseList(p.stack),
      cta_label: p.ctaLabel,
      icon_name: p.icon
    })),
    showcaseCategories: formData.showcaseCategories.map(cat => ({
      ...cat,
      items: parseList(cat.items)
    })),
    featuredModules: formData.featuredModules,
    contactMethods: formData.contactMethods,
    footerLinks: formData.footerLinks,
    statusPills: formData.statusPills,
    experience: formData.experience.map(exp => {
      const matchingItems = formData.showcaseCategories
        .filter(cat => cat.relation === exp.relation)
        .flatMap(cat => Array.isArray(cat.items) ? cat.items : parseList(cat.items));
      const autoComponents = Array.from(new Set(matchingItems)).slice(0, 4);

      return {
        ...exp,
        highlights: parseList(exp.highlights),
        relatedComponents: autoComponents,
        related_components: autoComponents
      }
    }),
  }
}

function DraftPreview({ formData }) {
  return <PortfolioPage preview data={{ ...formData, ...portfolioPayload(formData) }}/>
}

function PreviewDialog({ formData, section = "home", children }) {
  function openSection(event) {
    event.preventDefault()
    const pane = event.target
    pane.querySelector("header button")?.focus({ preventScroll: true })
    pane.querySelector(`main > #${section}`)?.scrollIntoView({ behavior: "instant" })
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="draft-preview" showCloseButton={false} aria-describedby={undefined} onOpenAutoFocus={openSection}>
        <DialogTitle className="sr-only">Portfolio preview</DialogTitle>
        <DraftPreview formData={formData}/>
      </DialogContent>
    </Dialog>
  )
}

function SectionPreviews({ data }) {
  const { personalInfo, heroContent, aboutContent, sectionCopy } = data
  const project = data.projects[0]
  const job = data.experience[0] || data.featuredModules[0]
  const skills = data.showcaseCategories[0]
  const tiles = [
    ["home", "Hero", LayoutTemplate, personalInfo.name || heroContent.eyebrow || heroContent.title || "Portfolio", heroContent.title || personalInfo.title || heroContent.description],
    ["projects", "Projects", FolderKanban, project?.title || sectionCopy.projects.title, project?.description || joinList(project?.stack)],
    ["about", "About", User, aboutContent.title || "About", aboutContent.description || personalInfo.subtitle || data.skillGroups[0]?.title || data.heroFocus.title],
    ["experience", "Experience", BriefcaseBusiness, job?.title || sectionCopy.experience.title, job?.company || job?.summary || job?.body],
    ["components", "Skills", Sparkles, skills?.title || sectionCopy.components.title, joinList(skills?.items) || skills?.preview],
    ["contact", "Contact", Mail, data.contactMethods[0]?.value || sectionCopy.contact.title || "Get in touch", sectionCopy.contact.description],
  ]
  return (
    <details open className="editor-previews group/previews min-w-0">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
        <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10"/>
        Live previews
        <ChevronDown className="ml-auto size-4 -rotate-90 text-muted-foreground transition-transform group-open/previews:rotate-0"/>
      </summary>
      <div className="preview-list">
        {tiles.filter(([id]) => hasDestination(`#${id}`, data)).map(([id, label, Icon, title, detail]) => (
          <PreviewDialog key={id} formData={data} section={id}>
            <button type="button" aria-label={`Preview ${label}`} title={[title, detail].filter(Boolean).join(" — ")}
              className="preview-tile group" data-section={id}>
              {id === "home" ? <img className="theme-art" alt="" src="/assets/ridges.webp"/> :
                <span className="preview-icon"><Icon size={18}/></span>}
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="preview-title">{title || detail || "Open preview"}</span>
                {id === "home" && <span className="block truncate text-xs text-muted-foreground">{personalInfo.title || detail}</span>}
              </span>
              <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground group-hover:text-primary"/>
            </button>
          </PreviewDialog>
        ))}
      </div>
    </details>
  )
}

function ensureArray(value) {
  return Array.isArray(value) ? value : []
}

const extractList = (field) => {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  if (Array.isArray(field.results)) return field.results;
  return [];
}

function EditorSection({ title, description, action, children }) {
  return (
    <div className="cinematic-panel-strong mb-6 last:mb-0">
      
      <div className="p-6 pb-0!">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {action && <div className="w-full sm:w-auto">{action}</div>}
        </div>
      </div>
      
      <div className="p-6">
        {children}
      </div>
    </div>
  )
}

function ItemFrame({ title, subtitle, iconName, onRemove, children }) {
  return (
    <div className="editor-item mb-5 min-w-0 rounded-xl border p-4 last:mb-0 sm:p-5">
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-border/30 pb-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-transform duration-500 group-hover:scale-110">
            {createElement(resolveIcon(iconName), { className: "size-4 sm:size-5" })}
          </div>
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-medium text-foreground truncate tracking-tight">{title || "Untitled"}</p>
            {subtitle ? <p className="text-xs font-light text-muted-foreground truncate mt-0.5">{subtitle}</p> : null}
          </div>
        </div>
        <Button type="button" variant="ghost" aria-label={`Remove ${title || "item"}`} size="icon" className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={onRemove}>
          <Trash2 className="size-4 sm:size-4.5" />
        </Button>
      </div>
      {children}
    </div>
  )
}

function IconField({ label, value, onChange }) {
  return (
    <Field className="w-full">
      <FieldLabel className="text-sm font-medium tracking-wide">{label}</FieldLabel>
      <div className="space-y-3 w-full">
        <div className="flex items-center gap-3 rounded-xl border border-border/40 bg-card/30 px-4 py-3 text-sm backdrop-blur-sm w-full overflow-hidden">
          {createElement(resolveIcon(value), { className: "size-5 shrink-0 text-primary" })}
          <span className="text-muted-foreground font-light truncate">{value || "No icon selected"}</span>
        </div>
        <LucideIconPicker value={value} onChange={onChange} />
      </div>
    </Field>
  )
}

export default function PortfolioEditor({ portfolioIndex = 1 }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [saving, setSaving] = useState(false)
  const [isNewPortfolio, setIsNewPortfolio] = useState(false)
  const [resumeFile, setResumeFile] = useState(null)
  const [formData, setFormData] = useState(() => initialFormState(portfolioIndex))
  const tabs = useRef(null)

  const loadPortfolioData = useCallback(() => {
    return fetchDashboardPortfolios().then(async portfolioListResponse => {
      if (!Array.isArray(portfolioListResponse?.portfolios)) throw new Error("Couldn’t load your portfolio list.")
      const existingPortfolio = portfolioListResponse.portfolios.find(
        (item) => Number(item.order_index) === Number(portfolioIndex)
      )

      if (!existingPortfolio) {
        setIsNewPortfolio(true)
        setFormData(initialFormState(portfolioIndex))
        return
      }

      setIsNewPortfolio(false)
      
      const apiData = await fetchPortfolioAuthenticated(portfolioIndex)

      if (apiData) {
        setFormData((current) => ({
          ...current,
          profilePicture: apiData.profilePicture,
          resumeUrl: apiData.resumeUrl,
          isEnabled: apiData.isEnabled ?? apiData.is_enabled ?? current.isEnabled,
          orderIndex: apiData.orderIndex ?? apiData.order_index ?? apiData.new_order_index ?? current.orderIndex,
          
          personalInfo: { 
            ...current.personalInfo, 
            ...(apiData.personalInfo || {}),
            resumeUrl: apiData.personalInfo?.resumeUrl || apiData.personalInfo?.resume_url || current.personalInfo?.resumeUrl || ""
          },
          heroContent: { ...current.heroContent, ...(apiData.heroContent || {}) },
          aboutContent: { ...current.aboutContent, ...(apiData.aboutContent || {}) },
          
          heroActions: { ...current.heroActions, ...(apiData.heroActions || apiData.hero_actions || {}) },
          heroFocus: { 
            ...current.heroFocus, 
            ...(apiData.heroFocus || apiData.hero_focus || {}),
            areas: extractList((apiData.heroFocus || apiData.hero_focus)?.areas).map(item => ({ 
              ...item, icon: item.icon || item.iconName || item.icon_name || "Sparkles" 
            }))
          },
          sectionCopy: {
            ...apiData.sectionCopy,
            projects: { ...current.sectionCopy.projects, ...((apiData.sectionCopy || apiData.section_copy)?.projects || {}) },
            experience: { ...current.sectionCopy.experience, ...((apiData.sectionCopy || apiData.section_copy)?.experience || {}) },
            components: { ...current.sectionCopy.components, ...((apiData.sectionCopy || apiData.section_copy)?.components || {}) },
            contact: { ...current.sectionCopy.contact, ...((apiData.sectionCopy || apiData.section_copy)?.contact || {}) },
          },
          pageCopy: { ...current.pageCopy, ...(apiData.pageCopy || apiData.page_copy || {}) },

          heroBadges: extractList(apiData.heroBadges || apiData.hero_badges),
          heroHighlights: extractList(apiData.heroHighlights || apiData.hero_highlights).map(item => ({ 
            ...item, icon: item.icon || item.iconName || item.icon_name || "FileText" 
          })),
          heroMetrics: extractList(apiData.heroMetrics || apiData.hero_metrics).map(item => ({ 
            ...item, icon: item.icon || item.iconName || item.icon_name || "Sparkles" 
          })),
          skillGroups: extractList(apiData.skillGroups || apiData.skill_groups).map(item => ({ 
            ...item, icon: item.icon || item.iconName || item.icon_name || "Sparkles" 
          })),
          projects: extractList(apiData.projects).map(item => ({ 
            ...item, 
            icon: item.icon || item.iconName || item.icon_name || "Globe",
            ctaLabel: item.ctaLabel || item.cta_label || "",
            href: item.href || ""
          })),
          experience: extractList(apiData.experience).map((item) => ({
            ...item,
            highlights: ensureArray(item.highlights),
            relatedComponents: ensureArray(item.relatedComponents || item.related_components),
            icon: item.icon || item.iconName || item.icon_name || "User"
          })),
          showcaseCategories: extractList(apiData.showcaseCategories || apiData.showcase_categories).map((item) => ({
            ...item,
            icon: item.icon || item.iconName || item.icon_name || "Component",
          })),
          featuredModules: extractList(apiData.featuredModules || apiData.featured_modules).map((item) => ({
            ...item,
            icon: item.icon || item.iconName || item.icon_name || "Blocks",
          })),
          contactMethods: extractList(apiData.contactMethods || apiData.contact_methods).map((item) => ({
            ...item,
            icon: item.icon || item.iconName || item.icon_name || "Mail",
          })),
          navigationLinks: extractList(apiData.navigationLinks || apiData.navigation_links).map(item => ({ 
            ...item, icon: item.icon || item.iconName || item.icon_name || "Link2" 
          })),
          footerLinks: extractList(apiData.footerLinks || apiData.footer_links).map(item => ({ 
            ...item, icon: item.icon || item.iconName || item.icon_name || "Globe" 
          })),
          statusPills: extractList(apiData.statusPills || apiData.status_pills).map((item) => ({
            ...item,
            icon: item.icon || item.iconName || item.icon_name || "Component",
          })),
        }))
      }
    }).catch(error => {
      setLoadError(error.message || "Failed to load portfolio data.")
    }).finally(() => setLoading(false))
  }, [portfolioIndex])

  useEffect(() => {
    loadPortfolioData()
  }, [loadPortfolioData])

  const handleNestedChange = (section, field, value) => {
    setFormData((current) => ({ ...current, [section]: { ...current[section], [field]: value } }))
  }

  const handleActionChange = (type, field, value) => {
    setFormData((current) => ({
      ...current,
      heroActions: { ...current.heroActions, [type]: { ...current.heroActions[type], [field]: value } }
    }))
  }

  const handleSectionCopyChange = (section, field, value) => {
    setFormData((current) => ({
      ...current,
      sectionCopy: { ...current.sectionCopy, [section]: { ...current.sectionCopy[section], [field]: value } }
    }))
  }

  const handleFocusAreaChange = (index, field, value) => {
    setFormData((current) => {
      const nextAreas = [...(current.heroFocus.areas || [])]
      nextAreas[index] = { ...nextAreas[index], [field]: value }
      return { ...current, heroFocus: { ...current.heroFocus, areas: nextAreas } }
    })
  }

  const addFocusArea = () => {
    setFormData((current) => ({
      ...current,
      heroFocus: { ...current.heroFocus, areas: [...(current.heroFocus.areas || []), { ...templates.heroFocusAreas }] }
    }))
  }

  const removeFocusArea = (index) => {
    setFormData((current) => ({
      ...current,
      heroFocus: { ...current.heroFocus, areas: current.heroFocus.areas.filter((_, i) => i !== index) }
    }))
  }

  const handleArrayChange = (arrayName, index, field, value) => {
    setFormData((current) => {
      const nextItems = [...current[arrayName]]
      nextItems[index] = { ...nextItems[index], [field]: value }
      return { ...current, [arrayName]: nextItems }
    })
  }

  const handleArrayListChange = (arrayName, index, field, value) => {
    handleArrayChange(arrayName, index, field, value)
  }

  const addItem = (arrayName) => {
    setFormData((current) => ({
      ...current,
      [arrayName]: [...current[arrayName], { ...templates[arrayName] }],
    }))
  }

  const removeItem = (arrayName, index) => {
    setFormData((current) => ({
      ...current,
      [arrayName]: current[arrayName].filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const handleSubmit = async () => {
    if (!Number.isSafeInteger(formData.orderIndex) || formData.orderIndex < 1) {
      toast.error("Use a whole number greater than zero for the display index.")
      return
    }
    setSaving(true)
    try {
      const payload = portfolioPayload(formData)
      const save = isNewPortfolio ? createNewPortfolio : updatePortfolio
      const saved = await save(payload, portfolioIndex)
      const savedIndex = Number(saved.orderIndex ?? portfolioIndex)
      setIsNewPortfolio(false)
      setFormData(current => ({
        ...current,
        orderIndex: savedIndex,
        isEnabled: saved.isEnabled ?? current.isEnabled,
      }))

      if (resumeFile) {
        toast.loading("Uploading resume...", { id: "resume-upload" })
        try {
          await uploadResumeFile(resumeFile, savedIndex)
          toast.success("Portfolio and resume saved.", { id: "resume-upload" })
          setResumeFile(null)
          if (savedIndex === portfolioIndex) {
            setLoading(true)
            await loadPortfolioData()
          }
        } catch {
          toast.error("Portfolio saved. The resume upload failed. Please try again.", { id: "resume-upload" })
        }
      } else {
        toast.success(isNewPortfolio ? "Portfolio created successfully" : "Portfolio updated successfully")
      }
      if (savedIndex !== portfolioIndex) navigate(`/dashboard/portfolios/${savedIndex}/edit`, { replace: true })

    } catch (error) {
      toast.error(error.message || (isNewPortfolio ? "Failed to create portfolio" : "Failed to update portfolio"))
    } finally {
      setSaving(false)
    }
  }

  if (loadError) return (
    <div className="cinematic-panel space-y-4 p-6" role="alert">
      <h1 className="text-xl font-semibold">Couldn’t open the editor</h1>
      <p className="text-muted-foreground">{loadError}</p>
      <Button onClick={() => { setLoadError(""); setLoading(true); loadPortfolioData() }}>Try again</Button>
    </div>
  )

  if (loading) return <DashboardLoading label="Loading portfolio…"/>

  return (
    <div className="portfolio-editor -mt-3 pb-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="builder-title">{isNewPortfolio ? "New portfolio" : "Edit portfolio"}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
            Portfolio #{portfolioIndex}
            <label className="flex items-center gap-2 border-l pl-3">
              <Switch aria-label="Public access" checked={formData.isEnabled} onCheckedChange={isEnabled => setFormData(current => ({ ...current, isEnabled }))}/>
              {formData.isEnabled ? "Public when sharing is on" : "Hidden"}
            </label>
          </div>
        </div>
        <div className="editor-actions flex gap-2 max-sm:w-full">
          <PreviewDialog formData={formData}>
            <Button variant="outline" className="h-10"><Eye/> Preview</Button>
          </PreviewDialog>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? <Loader2 className="animate-spin"/> : <Save/>}
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      <div className="editor-workspace">
      <SectionPreviews data={formData}/>

      <Tabs ref={tabs} defaultValue="identity" className="editor-form flex min-w-0 flex-col gap-0"
        onValueChange={() => {
          const form = tabs.current
          if (form.getBoundingClientRect().top < parseFloat(getComputedStyle(form).scrollMarginTop)) {
            form.scrollIntoView({ behavior: "instant" })
          }
        }}>
        <div className="editor-tabs sticky z-30 bg-background py-2">
            <TabsList
              aria-label="Portfolio fields"
              className="flex w-full gap-0 rounded-xl p-1"
            >
              {[
                { value: "identity", icon: User, label: "Identity" },
                { value: "content", icon: LayoutTemplate, label: "Content" },
                { value: "sections", icon: FileText, label: "Sections" },
                { value: "links", icon: Link2, label: "Links" },
                { value: "settings", icon: Settings2, label: "Settings" }
              ].map((tab) => (
                <TabsTrigger 
                  key={tab.value}
                  value={tab.value} 
                  className="flex-1 rounded-lg px-0 py-2 text-[11px] min-[375px]:text-xs sm:text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-primary/10 data-[state=active]:text-primary hover:text-foreground"
                >
                  <tab.icon className="size-4" /> {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
        </div>

        <TabsContent value="identity" className="mt-2 outline-none">
          <EditorSection 
            title="Personal information" 
            description="Your name, role, links, and resume."
          >
            <FieldGroup className="flex flex-col sm:grid gap-5 sm:grid-cols-2">
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Full name</FieldLabel><Input className={inputClass} value={formData.personalInfo.name} onChange={(e) => handleNestedChange("personalInfo", "name", e.target.value)} placeholder="e.g. Jane Doe" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Short name</FieldLabel><Input className={inputClass} value={formData.personalInfo.shortName} onChange={(e) => handleNestedChange("personalInfo", "shortName", e.target.value)} placeholder="e.g. jdoe" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Professional title</FieldLabel><Input className={inputClass} value={formData.personalInfo.title} onChange={(e) => handleNestedChange("personalInfo", "title", e.target.value)} placeholder="e.g. Full-stack Developer" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Core Competency</FieldLabel><Input className={inputClass} value={formData.personalInfo.subtitle} onChange={(e) => handleNestedChange("personalInfo", "subtitle", e.target.value)} placeholder="e.g. React, Python, PostgreSQL" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Location</FieldLabel><Input className={inputClass} value={formData.personalInfo.location} onChange={(e) => handleNestedChange("personalInfo", "location", e.target.value)} placeholder="e.g. New York, USA" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Public email</FieldLabel><Input className={inputClass} type="email" value={formData.personalInfo.email} onChange={(e) => handleNestedChange("personalInfo", "email", e.target.value)} placeholder="e.g. hello@example.com" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">GitHub/Portfolio URL</FieldLabel><Input className={inputClass} value={formData.personalInfo.github} onChange={(e) => handleNestedChange("personalInfo", "github", e.target.value)} placeholder="e.g. https://github.com/username" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">LinkedIn URL</FieldLabel><Input className={inputClass} value={formData.personalInfo.linkedin} onChange={(e) => handleNestedChange("personalInfo", "linkedin", e.target.value)} placeholder="e.g. https://linkedin.com/in/username" /></Field>
              
              <Field className="sm:col-span-2">
                <FieldLabel className="text-sm font-medium tracking-wide">Resume Upload (PDF)</FieldLabel>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
                  <Input 
                    type="file" 
                    accept="application/pdf"
                    onChange={(e) => setResumeFile(e.target.files[0] || null)} 
                    className={`${inputClass} !py-2 w-full sm:max-w-md file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-primary/20 file:text-primary hover:file:bg-primary/30 cursor-pointer`}
                  />
                  {formData.personalInfo.resumeUrl && (
                    <a 
                      href={formData.personalInfo.resumeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-2 whitespace-nowrap mt-2 sm:mt-0"
                    >
                      <FileText className="size-4.5" />
                      View Current Resume
                    </a>
                  )}
                </div>
                {resumeFile && (
                  <p className="text-xs font-light text-muted-foreground mt-2">
                    Selected file: <span className="font-medium text-foreground">{resumeFile.name}</span>
                  </p>
                )}
              </Field>
            </FieldGroup>
          </EditorSection>
        </TabsContent>

        <TabsContent value="content" className="mt-2 outline-none">
          <EditorSection 
            title="Hero content" 
            description="Top-of-page messaging and headline copy."
          >
            <FieldGroup className="flex flex-col gap-5">
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Name</FieldLabel><Input className={inputClass} value={formData.heroContent.eyebrow} onChange={(e) => handleNestedChange("heroContent", "eyebrow", e.target.value)} placeholder="e.g. Hello, I'm Jane" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Title</FieldLabel><Textarea className={textareaClass} rows={3} value={formData.heroContent.title} onChange={(e) => handleNestedChange("heroContent", "title", e.target.value)} placeholder="e.g. I build scalable backend systems..." /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Description</FieldLabel><Textarea className={textareaClass} rows={5} value={formData.heroContent.description} onChange={(e) => handleNestedChange("heroContent", "description", e.target.value)} placeholder="e.g. I specialize in Python, Django, and React..." /></Field>
            </FieldGroup>
          </EditorSection>

          <EditorSection title="Hero actions" description="Call to action buttons rendered in the hero area.">
            <FieldGroup className="flex flex-col sm:grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border p-5 space-y-4">
                <h4 className="text-sm font-medium tracking-wide text-primary">Primary Action</h4>
                <Field><FieldLabel>Label</FieldLabel><Input className={inputClass} value={formData.heroActions?.primary?.label} onChange={(e) => handleActionChange("primary", "label", e.target.value)} placeholder="e.g. View projects" /></Field>
                <Field><FieldLabel>Href</FieldLabel><Input className={inputClass} value={formData.heroActions?.primary?.href} onChange={(e) => handleActionChange("primary", "href", e.target.value)} placeholder="e.g. #projects" /></Field>
              </div>
              <div className="rounded-xl border p-5 space-y-4">
                <h4 className="text-sm font-medium tracking-wide text-primary">Secondary Action</h4>
                <Field><FieldLabel>Label</FieldLabel><Input className={inputClass} value={formData.heroActions?.secondary?.label} onChange={(e) => handleActionChange("secondary", "label", e.target.value)} placeholder="e.g. GitHub" /></Field>
                <Field><FieldLabel>Href</FieldLabel><Input className={inputClass} value={formData.heroActions?.secondary?.href} onChange={(e) => handleActionChange("secondary", "href", e.target.value)} placeholder="e.g. https://github.com" /></Field>
              </div>
            </FieldGroup>
          </EditorSection>

          <EditorSection
            title="Hero metrics"
            description="Small high-impact stats shown near the hero area."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("heroMetrics")}><Plus className="mr-2 size-4" />Add metric</Button>}
          >
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {formData.heroMetrics.map((metric, index) => (
                <ItemFrame key={`metric-${index}`} title={metric.label} subtitle={metric.value} iconName={metric.icon || "Sparkles"} onRemove={() => removeItem("heroMetrics", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Value</FieldLabel><Input className={inputClass} value={metric.value} onChange={(e) => handleArrayChange("heroMetrics", index, "value", e.target.value)} placeholder="e.g. 5+" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={metric.label} onChange={(e) => handleArrayChange("heroMetrics", index, "label", e.target.value)} placeholder="e.g. Years of experience" /></Field>
                    <div className="sm:col-span-2">
                      <IconField label="Icon" value={metric.icon} onChange={(nextIcon) => handleArrayChange("heroMetrics", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Hero focus"
            description="Focus area chart and metrics displayed in the hero section."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={addFocusArea}><Plus className="mr-2 size-4" />Add focus area</Button>}
          >
            <FieldGroup className="mb-6 flex flex-col sm:grid gap-5 sm:grid-cols-2">
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Eyebrow</FieldLabel><Input className={inputClass} value={formData.heroFocus?.eyebrow} onChange={(e) => handleNestedChange("heroFocus", "eyebrow", e.target.value)} placeholder="e.g. Current focus" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Title</FieldLabel><Input className={inputClass} value={formData.heroFocus?.title} onChange={(e) => handleNestedChange("heroFocus", "title", e.target.value)} placeholder="e.g. Backend architecture" /></Field>
            </FieldGroup>
            
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {(formData.heroFocus?.areas || []).map((area, index) => (
                <ItemFrame key={`focus-${index}`} title={area.label} subtitle={`${area.value || 0}%`} iconName={area.icon || "Sparkles"} onRemove={() => removeFocusArea(index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={area.label} onChange={(e) => handleFocusAreaChange(index, "label", e.target.value)} /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Value (%)</FieldLabel><Input className={inputClass} type="number" value={area.value} onChange={(e) => handleFocusAreaChange(index, "value", Number(e.target.value))} /></Field>
                    <div className="sm:col-span-2">
                      <IconField label="Icon" value={area.icon} onChange={(nextIcon) => handleFocusAreaChange(index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Hero badges & Highlights"
            description="Tags and detail cards shown under the hero."
          >
            <div className="space-y-8">
              <div>
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h4 className="text-base font-medium tracking-wide">Badges</h4>
                  <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("heroBadges")}><Plus className="mr-2 size-4" />Add badge</Button>
                </div>
                <div className="flex flex-col sm:grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {formData.heroBadges.map((badge, index) => (
                    <div key={`badge-${index}`} className="flex items-center gap-2 rounded-xl border border-border/40 bg-card/20 p-2 pl-4 w-full">
                      <Input value={badge.label} placeholder="Label" className="h-10 border-0 bg-transparent px-0 focus-visible:ring-0 text-sm font-light" onChange={(e) => handleArrayChange("heroBadges", index, "label", e.target.value)} />
                      <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:bg-destructive/20 hover:text-destructive transition-colors" onClick={() => removeItem("heroBadges", index)}><Trash2 className="size-4" /></Button>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-border/30" />

              <div>
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h4 className="text-base font-medium tracking-wide">Highlights</h4>
                  <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("heroHighlights")}><Plus className="mr-2 size-4" />Add highlight</Button>
                </div>
                <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2">
                  {formData.heroHighlights.map((highlight, index) => (
                    <ItemFrame key={`highlight-${index}`} title={highlight.title} subtitle="Hero detail card" iconName={highlight.icon || "FileText"} onRemove={() => removeItem("heroHighlights", index)}>
                      <FieldGroup className="flex flex-col gap-4">
                        <Field><FieldLabel>Title</FieldLabel><Input className={inputClass} value={highlight.title} onChange={(e) => handleArrayChange("heroHighlights", index, "title", e.target.value)} /></Field>
                        <Field><FieldLabel>Description</FieldLabel><Textarea className={textareaClass} rows={3} value={highlight.description} onChange={(e) => handleArrayChange("heroHighlights", index, "description", e.target.value)} /></Field>
                        <div className="w-full">
                          <IconField label="Icon" value={highlight.icon} onChange={(nextIcon) => handleArrayChange("heroHighlights", index, "icon", nextIcon)} />
                        </div>
                      </FieldGroup>
                    </ItemFrame>
                  ))}
                </div>
              </div>
            </div>
          </EditorSection>

          <EditorSection
            title="Status pills"
            description="Compact pills shown in the hero section."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("statusPills")}><Plus className="mr-2 size-4" />Add pill</Button>}
          >
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {formData.statusPills.map((item, index) => (
                <ItemFrame key={`pill-${index}`} title={item.label} subtitle={item.icon || "Icon"} iconName={item.icon || "Component"} onRemove={() => removeItem("statusPills", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={item.label} onChange={(e) => handleArrayChange("statusPills", index, "label", e.target.value)} /></Field>
                    <div className="sm:col-span-1 w-full">
                      <IconField label="Icon" value={item.icon} onChange={(nextIcon) => handleArrayChange("statusPills", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection 
            title="About section" 
            description="Longer narrative content about you and your work."
          >
            <FieldGroup className="flex flex-col gap-5">
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Section title</FieldLabel><Input className={inputClass} value={formData.aboutContent.title} onChange={(e) => handleNestedChange("aboutContent", "title", e.target.value)} placeholder="e.g. About Me" /></Field>
              <Field><FieldLabel className="text-sm font-medium tracking-wide">Description</FieldLabel><Textarea className={textareaClass} rows={6} value={formData.aboutContent.description} onChange={(e) => handleNestedChange("aboutContent", "description", e.target.value)} placeholder="e.g. Here is my story..." /></Field>
            </FieldGroup>
          </EditorSection>

          <EditorSection title="Section copy" description="Overarching headers and descriptions for major page sections.">
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2">
              {['projects', 'experience', 'components', 'contact'].map((sec) => (
                <div key={sec} className="rounded-xl border p-5 space-y-6">
                  <h3 className="overline border-b pb-4 text-primary">{sec}</h3>
                  <div className="flex flex-col gap-4">
                    <Field><FieldLabel>Eyebrow</FieldLabel><Input className={inputClass} value={formData.sectionCopy?.[sec]?.eyebrow} onChange={(e) => handleSectionCopyChange(sec, "eyebrow", e.target.value)} placeholder="e.g. Selected Work" /></Field>
                    <Field><FieldLabel>Title</FieldLabel><Input className={inputClass} value={formData.sectionCopy?.[sec]?.title} onChange={(e) => handleSectionCopyChange(sec, "title", e.target.value)} placeholder="e.g. My Projects" /></Field>
                    <Field><FieldLabel>Description</FieldLabel><Textarea className={textareaClass} rows={3} value={formData.sectionCopy?.[sec]?.description} onChange={(e) => handleSectionCopyChange(sec, "description", e.target.value)} placeholder="e.g. A collection of..." /></Field>
                  </div>
                </div>
              ))}
            </div>
          </EditorSection>
        </TabsContent>

        <TabsContent value="sections" className="mt-2 outline-none">
          <EditorSection
            title="Skill groups"
            description="Stack and capabilities used in the about section."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("skillGroups")}><Plus className="mr-2 size-4" />Add group</Button>}
          >
            <div className="flex flex-col gap-5">
              {formData.skillGroups.map((group, index) => (
                <ItemFrame key={`skill-${index}`} title={group.title} subtitle="Grouped skills with description" iconName={group.icon || "Sparkles"} onRemove={() => removeItem("skillGroups", index)}>
                  <FieldGroup className="flex flex-col gap-4">
                    <Field><FieldLabel>Title</FieldLabel><Input className={inputClass} value={group.title} onChange={(e) => handleArrayChange("skillGroups", index, "title", e.target.value)} placeholder="e.g. Frontend Development" /></Field>
                    <Field><FieldLabel>Description</FieldLabel><Textarea className={textareaClass} rows={3} value={group.description} onChange={(e) => handleArrayChange("skillGroups", index, "description", e.target.value)} placeholder="e.g. Building responsive UI..." /></Field>
                    <Field><FieldLabel>Items</FieldLabel><Input className={inputClass} value={joinList(group.items)} onChange={(e) => handleArrayListChange("skillGroups", index, "items", e.target.value)} placeholder="React, Next.js, Tailwind" /></Field>
                    <div className="w-full">
                      <IconField label="Icon" value={group.icon} onChange={(nextIcon) => handleArrayChange("skillGroups", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Projects"
            description="Portfolio cards for featured work."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("projects")}><Plus className="mr-2 size-4" />Add project</Button>}
          >
            <div className="flex flex-col gap-5">
              {formData.projects.map((project, index) => (
                <ItemFrame key={`project-${index}`} title={project.title} subtitle={project.eyebrow} iconName={project.icon || "Globe"} onRemove={() => removeItem("projects", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Title</FieldLabel><Input className={inputClass} value={project.title} onChange={(e) => handleArrayChange("projects", index, "title", e.target.value)} placeholder="e.g. E-commerce Platform" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Eyebrow</FieldLabel><Input className={inputClass} value={project.eyebrow} onChange={(e) => handleArrayChange("projects", index, "eyebrow", e.target.value)} placeholder="e.g. Web App" /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Description</FieldLabel><Textarea className={textareaClass} rows={4} value={project.description} onChange={(e) => handleArrayChange("projects", index, "description", e.target.value)} placeholder="e.g. A full-stack marketplace..." /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Stack</FieldLabel><Input className={inputClass} value={joinList(project.stack)} onChange={(e) => handleArrayListChange("projects", index, "stack", e.target.value)} placeholder="React, Node.js, MongoDB" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Stat</FieldLabel><Input className={inputClass} value={project.stat} onChange={(e) => handleArrayChange("projects", index, "stat", e.target.value)} placeholder="e.g. 10k+ active users" /></Field>
                    
                    <Field className="sm:col-span-1"><FieldLabel>Action URL (Href)</FieldLabel><Input className={inputClass} value={project.href || ""} onChange={(e) => handleArrayChange("projects", index, "href", e.target.value)} placeholder="e.g. https://github.com/..." /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Button Text</FieldLabel><Input className={inputClass} value={project.ctaLabel || ""} onChange={(e) => handleArrayChange("projects", index, "ctaLabel", e.target.value)} placeholder="e.g. View Code" /></Field>

                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={project.icon} onChange={(nextIcon) => handleArrayChange("projects", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Experience"
            description="Career timeline and role details."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("experience")}><Plus className="mr-2 size-4" />Add experience</Button>}
          >
            <div className="flex flex-col gap-5">
              {formData.experience.map((item, index) => (
                <ItemFrame key={`experience-${index}`} title={item.title} subtitle={item.company} iconName={item.icon || "User"} onRemove={() => removeItem("experience", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Period</FieldLabel><Input className={inputClass} value={item.period} onChange={(e) => handleArrayChange("experience", index, "period", e.target.value)} placeholder="e.g. 2022 - Present" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Relation</FieldLabel><Input className={inputClass} value={item.relation} onChange={(e) => handleArrayChange("experience", index, "relation", e.target.value)} placeholder="e.g. frontend" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Title</FieldLabel><Input className={inputClass} value={item.title} onChange={(e) => handleArrayChange("experience", index, "title", e.target.value)} placeholder="e.g. Senior Developer" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Company</FieldLabel><Input className={inputClass} value={item.company} onChange={(e) => handleArrayChange("experience", index, "company", e.target.value)} placeholder="e.g. Tech Corp" /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Summary</FieldLabel><Textarea className={textareaClass} rows={4} value={item.summary} onChange={(e) => handleArrayChange("experience", index, "summary", e.target.value)} placeholder="e.g. Led the frontend team..." /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Highlights</FieldLabel><Input className={inputClass} value={joinList(item.highlights)} onChange={(e) => handleArrayListChange("experience", index, "highlights", e.target.value)} placeholder="Built X, Improved Y" /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={item.icon} onChange={(nextIcon) => handleArrayChange("experience", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Showcase categories"
            description="Group related skills and choose an icon for each group."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("showcaseCategories")}><Plus className="mr-2 size-4" />Add category</Button>}
          >
            <div className="flex flex-col gap-5">
              {formData.showcaseCategories.map((item, index) => (
                <ItemFrame key={`showcase-${index}`} title={item.title} subtitle={item.relation} iconName={item.icon || "Component"} onRemove={() => removeItem("showcaseCategories", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Title</FieldLabel><Input className={inputClass} value={item.title} onChange={(e) => handleArrayChange("showcaseCategories", index, "title", e.target.value)} placeholder="e.g. Core Components" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Relation</FieldLabel><Input className={inputClass} value={item.relation} onChange={(e) => handleArrayChange("showcaseCategories", index, "relation", e.target.value)} placeholder="e.g. frontend" /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Preview</FieldLabel><Textarea className={textareaClass} rows={3} value={item.preview} onChange={(e) => handleArrayChange("showcaseCategories", index, "preview", e.target.value)} placeholder="e.g. A collection of reusable UI elements..." /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Items</FieldLabel><Input className={inputClass} value={joinList(item.items)} onChange={(e) => handleArrayListChange("showcaseCategories", index, "items", e.target.value)} placeholder="Button, Input, Avatar" /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={item.icon} onChange={(nextIcon) => handleArrayChange("showcaseCategories", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Featured modules"
            description="Highlighted modules that pair with experience and showcase sections."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("featuredModules")}><Plus className="mr-2 size-4" />Add module</Button>}
          >
            <div className="flex flex-col gap-5">
              {formData.featuredModules.map((item, index) => (
                <ItemFrame key={`module-${index}`} title={item.title} subtitle={item.relation} iconName={item.icon || "Blocks"} onRemove={() => removeItem("featuredModules", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Title</FieldLabel><Input className={inputClass} value={item.title} onChange={(e) => handleArrayChange("featuredModules", index, "title", e.target.value)} placeholder="e.g. Authentication System" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Relation</FieldLabel><Input className={inputClass} value={item.relation} onChange={(e) => handleArrayChange("featuredModules", index, "relation", e.target.value)} placeholder="e.g. backend" /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Body</FieldLabel><Textarea className={textareaClass} rows={3} value={item.body} onChange={(e) => handleArrayChange("featuredModules", index, "body", e.target.value)} placeholder="e.g. Built a secure JWT-based auth flow..." /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Details</FieldLabel><Textarea className={textareaClass} rows={3} value={item.details} onChange={(e) => handleArrayChange("featuredModules", index, "details", e.target.value)} placeholder="e.g. Includes OTP verification and refresh tokens." /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={item.icon} onChange={(nextIcon) => handleArrayChange("featuredModules", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>
        </TabsContent>

        <TabsContent value="links" className="mt-2 outline-none">
          <EditorSection
            title="Navigation links"
            description="Header navigation items for the public portfolio."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("navigationLinks")}><Plus className="mr-2 size-4" />Add link</Button>}
          >
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {formData.navigationLinks.map((link, index) => (
                <ItemFrame key={`nav-${index}`} title={link.label} subtitle={link.href} iconName={link.icon || "Link2"} onRemove={() => removeItem("navigationLinks", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={link.label} onChange={(e) => handleArrayChange("navigationLinks", index, "label", e.target.value)} placeholder="e.g. Home" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Href</FieldLabel><Input className={inputClass} value={link.href} onChange={(e) => handleArrayChange("navigationLinks", index, "href", e.target.value)} placeholder="e.g. #hero" /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={link.icon} onChange={(nextIcon) => handleArrayChange("navigationLinks", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Contact methods"
            description="Public contact cards shown in the contact section."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("contactMethods")}><Plus className="mr-2 size-4" />Add method</Button>}
          >
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2">
              {formData.contactMethods.map((item, index) => (
                <ItemFrame key={`contact-${index}`} title={item.label} subtitle={item.value || item.href} iconName={item.icon || "Mail"} onRemove={() => removeItem("contactMethods", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={item.label} onChange={(e) => handleArrayChange("contactMethods", index, "label", e.target.value)} placeholder="e.g. Email" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Value</FieldLabel><Input className={inputClass} value={item.value} onChange={(e) => handleArrayChange("contactMethods", index, "value", e.target.value)} placeholder="e.g. hello@example.com" /></Field>
                    <Field className="sm:col-span-2"><FieldLabel>Href</FieldLabel><Input className={inputClass} value={item.href} onChange={(e) => handleArrayChange("contactMethods", index, "href", e.target.value)} placeholder="e.g. mailto:hello@example.com" /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={item.icon} onChange={(nextIcon) => handleArrayChange("contactMethods", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>

          <EditorSection
            title="Footer links"
            description="Links displayed in the footer."
            action={<Button type="button" variant="outline" size="sm" className="w-full sm:w-auto rounded-full border-border/50 bg-card/30 hover:bg-card/60 transition-colors" onClick={() => addItem("footerLinks")}><Plus className="mr-2 size-4" />Add footer link</Button>}
          >
            <div className="flex flex-col sm:grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {formData.footerLinks.map((link, index) => (
                <ItemFrame key={`footer-${index}`} title={link.label} subtitle={link.href} iconName={link.icon || "Globe"} onRemove={() => removeItem("footerLinks", index)}>
                  <FieldGroup className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                    <Field className="sm:col-span-1"><FieldLabel>Label</FieldLabel><Input className={inputClass} value={link.label} onChange={(e) => handleArrayChange("footerLinks", index, "label", e.target.value)} placeholder="e.g. Twitter" /></Field>
                    <Field className="sm:col-span-1"><FieldLabel>Href</FieldLabel><Input className={inputClass} value={link.href} onChange={(e) => handleArrayChange("footerLinks", index, "href", e.target.value)} placeholder="e.g. https://twitter.com/..." /></Field>
                    <div className="sm:col-span-2 w-full">
                      <IconField label="Icon" value={link.icon} onChange={(nextIcon) => handleArrayChange("footerLinks", index, "icon", nextIcon)} />
                    </div>
                  </FieldGroup>
                </ItemFrame>
              ))}
            </div>
          </EditorSection>
        </TabsContent>

        <TabsContent value="settings" className="mt-2 outline-none">
          <EditorSection title="Portfolio settings" description="Index and visibility controls for multi-portfolio management.">
            <div className="flex flex-col gap-5">
              <div className="rounded-[2rem] border border-border/30 bg-card/20 p-6 sm:p-8 w-full">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary mt-1 sm:mt-0 border border-primary/20">
                    <Sparkles className="size-5" />
                  </div>
                  <div>
                    <p className="text-base font-medium tracking-wide">Visibility</p>
                    <p className="text-xs font-light text-muted-foreground mt-1">This portfolio is currently {formData.isEnabled ? "visible" : "hidden"}.</p>
                  </div>
                </div>
                <Separator className="my-6 bg-border/40" />
                <div className="flex items-start sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium tracking-wide">Public access</p>
                    <p className="text-xs font-light text-muted-foreground mt-1">Enable or disable this portfolio without losing content.</p>
                  </div>
                  <Switch className="mt-1 sm:mt-0 shrink-0 data-[state=checked]:bg-primary" checked={formData.isEnabled} onCheckedChange={(checked) => setFormData((current) => ({ ...current, isEnabled: checked }))} />
                </div>
              </div>

              <div className="rounded-[2rem] border border-border/30 bg-card/20 p-6 sm:p-8 w-full md:min-w-[240px]">
                <Field className="w-full">
                  <FieldLabel className="text-sm font-medium tracking-wide">Display index</FieldLabel>
                  <Input
                    className={inputClass}
                    type="number"
                    min={1}
                    disabled={isNewPortfolio || saving}
                    value={formData.orderIndex}
                    onChange={(e) => setFormData((current) => ({ ...current, orderIndex: Number(e.target.value) || 1 }))}
                  />
                </Field>
                <p className="mt-4 text-xs font-light leading-relaxed text-muted-foreground">
                  {isNewPortfolio ? "Save this portfolio before changing its position." : "Changing this number also changes the portfolio’s public link."}
                </p>
              </div>
            </div>
          </EditorSection>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
