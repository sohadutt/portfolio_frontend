import { useEffect, useState } from "react"
import { Navigate, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom"
import { FolderKanban, LayoutDashboard, Loader2, Mail, Zap } from "lucide-react"
import { BuilderHeader } from "@/components/BuilderHeader"

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { SideProfile } from "@/components/user/SideProfile"
import { Toaster } from "@/components/ui/sonner"
import PortfolioManager from "@/components/dashboard/PortfolioManager"
import PortfolioEditor from "@/components/dashboard/PortfolioEditor"
import SubmissionInbox from "@/components/dashboard/SubmissionInbox"
import LucideIconBrowser from "@/components/dashboard/LucideIconBrowser"
import Jobby from "@/components/dashboard/jobby" 
import { getUserProfile, THEME_MAP } from "@/helper/functions"
import { Button } from "@/components/ui/button"

const dashboardLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/portfolios", label: "Portfolios", icon: FolderKanban },
  { to: "/dashboard/submissions", label: "Inbox", icon: Mail },
  { to: "/dashboard/jobby", label: "Jobs", icon: Zap },
]

const applyTheme = (themeMode) => {
  if (themeMode === undefined || themeMode === null) return

  const root = document.documentElement
  const themeClass = THEME_MAP[themeMode] || "theme-ocean"

  Object.values(THEME_MAP).forEach((theme) => root.classList.remove(theme))
  root.classList.add(themeClass)
}

export function DashboardOverview({ profile }) {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
        <NavLink className="ink-button" to="/dashboard/portfolios">{profile.portfolio_count ? "Manage portfolios" : "Create a portfolio"}</NavLink>
      </div>
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <article className="cinematic-panel cinematic-panel-hover rounded-[2rem] p-6 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/80">Account</p>
          <p className="mt-4 truncate text-xl sm:text-2xl font-medium tracking-tight text-foreground">@{profile?.username}</p>
          <p className="mt-1 truncate text-sm font-light text-muted-foreground">{profile?.email}</p>
        </article>

        <article className="cinematic-panel cinematic-panel-hover rounded-[2rem] p-6 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/80">Portfolio Access</p>
          <p className="mt-4 text-xl sm:text-2xl font-medium tracking-tight text-foreground flex items-center gap-2.5">
            {profile?.enable_share_token ? "Public" : "Private"}
          </p>
          <p className="mt-1 text-sm font-light text-muted-foreground">
            {profile?.portfolio_count || 0} portfolio{profile?.portfolio_count === 1 ? "" : "s"}
          </p>
        </article>

        <article className="cinematic-panel cinematic-panel-hover rounded-[2rem] p-6 sm:p-8 sm:col-span-2 xl:col-span-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/80">Theme</p>
          <p className="mt-4 text-xl sm:text-2xl font-medium tracking-tight capitalize text-foreground">
            {(THEME_MAP[profile?.theme_mode] || "theme-ocean").replace("theme-", "")}
          </p>
          <p className="mt-1 text-sm font-light text-muted-foreground">
            {profile?.is_verified ? "Verified account" : "Email verification pending"}
          </p>
        </article>
      </section>

      <div className="flex flex-wrap gap-3">
        <NavLink className="ink-button outline-action" to="/dashboard/submissions">Read messages</NavLink>
        <NavLink className="ink-button outline-action" to="/dashboard/jobby">Browse jobs</NavLink>
        <NavLink className="ink-button outline-action" to="/dashboard/icons">Browse icons</NavLink>
      </div>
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

  useEffect(() => {
    let isMounted = true
    document.title = 'Dashboard | Portfolio Builder'

    getUserProfile()
      .then((response) => {
        if (!isMounted) return
        setProfile(response)
        applyTheme(response?.theme_mode)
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

  if (loading) {
    return (
      <div className="cinematic-ambient flex h-screen w-full items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative flex items-center justify-center">
             <div className="absolute h-24 w-24 rounded-full bg-primary/20 blur-[40px]" />
             <Loader2 className="relative size-10 animate-spin text-primary" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
            Loading dashboard
          </p>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "18rem",
        "--sidebar-width-icon": "3.5rem",
      }}
    >
      <div className="dashboard flex min-h-screen w-full min-w-0 text-foreground">
        
        <SideProfile profileData={profile} onSaved={setProfile} />

        <SidebarInset className="min-w-0 bg-transparent flex flex-col w-full z-10">
          <div className="sticky top-0 z-40 border-b bg-background">
            <BuilderHeader leading={<SidebarTrigger className="size-9" />} />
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
              <Route index element={<DashboardOverview profile={profile} />} />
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

        <Toaster position="bottom-right" />
      </div>
    </SidebarProvider>
  )
}
