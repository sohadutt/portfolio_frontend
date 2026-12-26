import { lazy, Suspense, useEffect } from "react"
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
  Link
} from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import snapshot from "@/helper/default-portfolio.json"
import { Loader2 } from "lucide-react"

import { Toaster } from "@/components/ui/sonner"
import { BuilderHeader } from "@/components/BuilderHeader"
import { PortfolioPage } from "@/components/portfolio/PortfolioPage"
import { THEME_MAP } from "@/helper/functions"
import { ThemeContext, useThemeState } from "@/hooks/use-theme"
import { savedPalette, usePalette } from "@/hooks/use-palette"
import { getPublicPortfolioKey, loadPublicPortfolio, selectPublicPortfolio } from "@/store/portfolioSlice"
import { GoogleOAuthProvider } from '@react-oauth/google'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

const LoginPage = lazy(() => import("@/components/user/LoginPage"))
const HomePage = lazy(() => import("@/components/home.jsx"))
const Terms = lazy(() => import("@/components/docs/terms"))
const Privacy = lazy(() => import("@/components/docs/privacy"))
const DashboardLayout = lazy(() => import("@/components/dashboard/DashboardRoutes"))

function PageFallback({ label = "Loading" }) {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-sm font-light tracking-wide text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}

function withPageSuspense(children, label) {
  return (
    <Suspense fallback={<PageFallback label={label} />}>
      {children}
    </Suspense>
  )
}

const ProtectedRoute = ({ children }) => {
  const location = useLocation()
  const token = localStorage.getItem("access_token")
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

function GlobalFooter() {
  return (
    <footer className="border-t py-7 bg-background text-foreground">
      <div className="folio-width flex flex-col items-center justify-between gap-6 md:flex-row md:gap-4 md:py-0">
        <p className="text-center text-sm font-light tracking-wide text-muted-foreground md:text-left">
          © {new Date().getFullYear()} Portfolio Builder. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-light tracking-wide text-muted-foreground md:gap-6">
          <Link to="/terms" className="transition-colors duration-300 hover:text-primary">
            Terms of Service
          </Link>
          <Link to="/privacy" className="transition-colors duration-300 hover:text-primary">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  )
}

function BaseLayout() {
  usePalette()
  const { pathname } = useLocation()
  return (
    <div className="cinematic-ambient flex min-h-screen flex-col text-foreground">
      <BuilderHeader>
        {pathname.toLowerCase() !== "/login" && <Link className="text-sm font-medium" to="/login">Account</Link>}
      </BuilderHeader>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <GlobalFooter />
    </div>
  )
}

function PortfolioShell({ data, isDefaultPortfolio = false }) {
  const owner = data.personalInfo?.name
  const { pathname } = useLocation()
  const example = pathname.startsWith("/preview/")
  usePalette(example ? savedPalette() : THEME_MAP[data.themeMode] ?? THEME_MAP[0])
  useEffect(() => {
    document.title = owner ? `${owner} — Portfolio` : 'Portfolio'
  }, [owner])

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return <PortfolioPage data={data} isDefaultPortfolio={isDefaultPortfolio} />
}

function PublicPortfolioView({ token, index = 1 }) {
  const dispatch = useDispatch()
  const { data, error, requestKey } = useSelector(selectPublicPortfolio)
  const isDefaultPortfolio = !token && index === 1
  const key = getPublicPortfolioKey({ token, index })
  useEffect(() => {
    dispatch(loadPublicPortfolio({ token, index }))
  }, [dispatch, index, token])

  const current = requestKey === key
  const portfolio = current && data ? data : isDefaultPortfolio ? snapshot : null
  if (portfolio?.isEnabled === false) return <div className="grid min-h-screen place-items-center">This portfolio is private.</div>
  if (portfolio) return <PortfolioShell key={key} data={portfolio} isDefaultPortfolio={isDefaultPortfolio} />
  if (current && error) return (
    <div role="alert" className="grid min-h-screen place-content-center gap-5 px-6 text-center">
      <h1 className="text-3xl font-semibold">Portfolio unavailable</h1>
      <p>Check the link or try again in a moment.</p>
      <button className="rounded-xl bg-primary p-3 text-primary-foreground" onClick={() => dispatch(loadPublicPortfolio({ token, index }))}>Try again</button>
      <Link to="/home">Portfolio Builder</Link>
    </div>
  )
  return <PageFallback label="Loading portfolio…" />
}

function DefaultPortfolioRoute() {
  const { index } = useParams()
  return <PublicPortfolioView index={Number(index || 1)} />
}

function SharedPortfolioRoute() {
  const { token, index } = useParams()
  return <PublicPortfolioView token={token} index={Number(index || 1)} />
}

function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollReset />
      <Routes>
        <Route path="/" element={<DefaultPortfolioRoute />} />
        <Route path="/home" element={withPageSuspense(<HomePage />, "Loading home")} />
        <Route path="/hpme" element={<Navigate to="/home" replace />} />
        <Route path="/preview/:index" element={<DefaultPortfolioRoute />} />
        <Route path="/portfolio/:token" element={<SharedPortfolioRoute />} />
        <Route path="/portfolio/:token/:index" element={<SharedPortfolioRoute />} />

        <Route element={<BaseLayout />}>
          <Route path="/login" element={withPageSuspense(<GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID || ""}><LoginPage /></GoogleOAuthProvider>, "Loading login")} />
          <Route path="/terms" element={withPageSuspense(<Terms />, "Loading terms")} />
          <Route path="/privacy" element={withPageSuspense(<Privacy />, "Loading privacy")} />
        </Route>

        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              {withPageSuspense(<DashboardLayout />, "Loading dashboard")}
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function ScrollReset() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])
  return null
}

export default function App() {
  const appearance = useThemeState()
  return (
    <ThemeContext.Provider value={appearance}>
      <AppRouter />
      <Toaster position="bottom-right" theme={appearance.theme} />
    </ThemeContext.Provider>
  )
}
