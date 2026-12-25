import { useEffect, useState } from "react"
import { Navigate, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom"
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, FolderKanban, Globe, LayoutDashboard, Lock, Mail, Shapes } from "lucide-react"
import { BuilderHeader } from "@/components/BuilderHeader"

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { SideProfile } from "@/components/user/SideProfile"
import { DashboardLoading, PageHeading } from "./PageHeading"
import { savedPalette, usePalette } from "@/hooks/use-palette"
import PortfolioManager from "@/components/dashboard/PortfolioManager"
import PortfolioEditor from "@/components/dashboard/PortfolioEditor"
import SubmissionInbox from "@/components/dashboard/SubmissionInbox"
import LucideIconBrowser from "@/components/dashboard/LucideIconBrowser"
import Jobby from "@/components/dashboard/jobby" 
import { getUserProfile, THEME_MAP } from "@/helper/functions"

const dashboardLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/portfolios", label: "Portfolios", icon: FolderKanban },
  { to: "/dashboard/submissions", label: "Inbox", icon: Mail },
  { to: "/dashboard/jobby", label: "Jobs", icon: BriefcaseBusiness },
  { to: "/dashboard/icons", label: "Icons", icon: Shapes },
]

export function DashboardOverview({ profile, palette }) {
  const count = profile.portfolio_count || 0
  const shared = profile.enable_share_token && profile.share_token
  const shortcuts = [
    ["Inbox", "Read messages from your contact forms.", Mail, "submissions"],
    ["Jobs", "Compare openings with your skills.", BriefcaseBusiness, "jobby"],
    ["Icons", "Find an icon for a portfolio section.", Shapes, "icons"],
  ]
  return (
    <div className="space-y-6">
      <PageHeading title="Overview" description={profile.is_verified ? `@${profile.username} · Verified account` : `@${profile.username} · Email verification pending`}>
        <NavLink className="ink-button" to={count ? "/dashboard/portfolios" : "/dashboard/portfolios/1/edit"}>
          {count ? "Manage portfolios" : "Create a portfolio"} <ArrowRight size={16}/>
        </NavLink>
      </PageHeading>
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-primary/5 p-5 sm:p-6">
          <h2 className="flex items-center gap-3 text-xl font-semibold tracking-tight">
            <FolderKanban className="text-primary" size={22}/> {count} {count === 1 ? "portfolio" : "portfolios"}
          </h2>
          {shared && count > 0 && <a href={`/portfolio/${encodeURIComponent(profile.share_token)}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-medium hover:text-primary">View public page <ArrowUpRight size={16}/></a>}
        </div>
        <dl className="grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-5 sm:p-6">
            <dt className="text-sm text-muted-foreground">Link sharing</dt>
            <dd className="mt-2 flex items-center gap-2 font-medium">{shared ? <Globe size={16}/> : <Lock size={16}/>}{shared ? "Enabled" : "Private"}</dd>
          </div>
          <div className="p-5 sm:p-6">
            <dt className="text-sm text-muted-foreground">Color theme</dt>
            <dd className="mt-2 flex items-center gap-2 font-medium capitalize"><span className="size-4 rounded-full bg-primary"/>{palette.slice(6)}</dd>
          </div>
        </dl>
      </section>
      <nav aria-label="Shortcuts" className="divide-y rounded-2xl border bg-card">
        {shortcuts.map(([label, description, Icon, path]) => (
          <NavLink key={path} to={`/dashboard/${path}`} className="group flex items-center gap-4 px-5 py-4 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted sm:px-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19}/></span>
            <span className="flex-1 font-medium">{label}<span className="block text-sm font-normal text-muted-foreground">{description}</span></span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"/>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function EditPortfolioRoute() {
  const { index } = useParams()
  return <PortfolioEditor key={index} portfolioIndex={Number(index || 1)} />
}

export { PortfolioManager, SubmissionInbox, LucideIconBrowser, Jobby }

export default function DashboardLayout() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const [preview, setPreview] = useState(null)
  const palette = preview || THEME_MAP[profile?.theme_mode] || savedPalette()
  usePalette(palette, Boolean(profile) && !preview)

  useEffect(() => {
    let isMounted = true
    document.title = 'Dashboard | Portfolio Builder'

    getUserProfile()
      .then((response) => {
        if (!isMounted) return
        setProfile(response)
      })
      .catch((error) => {
        console.error("Dashboard Load Error:", error)
        if (error.status === 401 || error.response?.status === 401) {
          localStorage.removeItem("access_token")
          localStorage.removeItem("refresh_token")
          localStorage.removeItem("user_info")
          navigate("/login", { replace: true })
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => { isMounted = false }
  }, [navigate])

  if (!loading && !profile) return (
    <div className="grid min-h-screen place-content-center gap-5 text-center">
      <h1 className="text-xl font-semibold">Couldn’t load your dashboard</h1>
      <button onClick={() => window.location.reload()} className="rounded-lg bg-primary p-3 text-primary-foreground">Try again</button>
    </div>
  )

  if (loading) return <DashboardLoading label="Loading dashboard…" />

  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "18rem",
        "--sidebar-width-icon": "3.5rem",
      }}
    >
      <div className="dashboard flex min-h-screen w-full min-w-0 text-foreground">
        
        <SideProfile profileData={profile} onSaved={setProfile} onPreview={setPreview} />

        <SidebarInset className="min-w-0 bg-transparent flex flex-col w-full z-10">
          <div className="sticky top-0 z-40 border-b bg-background">
            <BuilderHeader leading={<SidebarTrigger className="size-9" aria-label="Toggle profile settings" />} />
            <nav aria-label="Dashboard" className="mx-auto flex h-12 w-[92%] max-w-6xl items-center justify-between sm:justify-start sm:gap-3">
              {dashboardLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-1.5 py-2 text-xs sm:px-3 sm:text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`
                  }
                >
                  <item.icon className="hidden size-4 lg:block" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="mx-auto w-[92%] max-w-6xl min-w-0 flex-1 py-7">
            <Routes>
              <Route index element={<DashboardOverview profile={profile} palette={palette} />} />
              <Route path="portfolios" element={<PortfolioManager shareToken={profile.enable_share_token && profile.share_token} />} />
              <Route path="portfolios/:index/edit" element={<EditPortfolioRoute />} />
              <Route path="submissions" element={<SubmissionInbox />} />
              <Route path="icons" element={<LucideIconBrowser />} />
              
              {/* Added Jobby Route */}
              <Route path="jobby" element={<Jobby />} />
              
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </SidebarInset>

      </div>
    </SidebarProvider>
  )
}
