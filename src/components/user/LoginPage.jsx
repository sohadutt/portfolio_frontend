import { useState, useEffect } from "react"
import { useTheme } from "@/hooks/use-theme"
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom"
import {
  BriefcaseBusiness,
  ArrowLeft
} from "lucide-react"

import { Separator } from "@/components/ui/separator"
import LoginForm from "@/components/user/LoginForm"
import SignupForm from "@/components/user/SignupForm"
import VerifyForm from "@/components/user/VerifyForm" 
import ForgotPasswordForm from "@/components/user/ForgotPasswordForm"
import ResetPasswordForm from "@/components/user/ResetPasswordForm"
import { THEME_MAP } from "@/helper/functions"

export default function LoginPage() {
  useTheme()
  const accessToken = localStorage.getItem("access_token")
  const location = useLocation()
  const [searchParams] = useSearchParams()
  
  const requestedMode = searchParams.get("mode")
  const source = searchParams.get("source")
  
  const [view, setView] = useState(() => (requestedMode === "signup" ? "signup" : "login"))
  
  // States to hold email targets for verification and password reset flows
  const [verifyEmail, setVerifyEmail] = useState("")
  const [resetEmail, setResetEmail] = useState("")

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname || "/dashboard"}${from.search || ""}${from.hash || ""}` : "/dashboard"

  useEffect(() => {
    const root = document.documentElement
    Object.values(THEME_MAP).forEach(t => root.classList.remove(t))
    const savedTheme = localStorage.getItem("theme") || "theme-ocean"
    root.classList.add(savedTheme)
    document.title = "Account | Portfolio Builder"
  }, [])

  if (accessToken) {
    return <Navigate to={redirectTo} replace />
  }

  const handleRequireVerification = (email) => {
    setVerifyEmail(email)
    setView("verify")
  }

  const handleForgotPassword = () => setView("forgot-password")
  
  const handleOtpSent = (email) => {
    setResetEmail(email)
    setView("reset-password")
  }

  const handleResetSuccess = () => setView("login")

  // Boolean flags to clean up rendering logic
  const isBackable = ["verify", "forgot-password", "reset-password"].includes(view)
  const isAuthFlow = ["login", "signup"].includes(view)

  return (
    <div className="grid min-h-[85svh] items-center gap-8 px-5 py-8 lg:grid-cols-2 lg:gap-16 lg:px-[8vw]">
      <div>
        <Link to="/home" className="flex items-center gap-3 text-lg font-semibold"><BriefcaseBusiness size={23}/>MyPortfolio</Link>
        <div className="hidden lg:block">
          <h1 className="mt-12 text-5xl font-semibold tracking-tight">Your work, in one place.</h1>
          <p className="mt-4 text-lg text-muted-foreground">Update your projects, customize your portfolio and manage inquiries.</p>
          <img src="/assets/ridges.webp" alt="" className="mt-6 w-full mix-blend-multiply dark:invert dark:hue-rotate-180 dark:mix-blend-screen"/>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        {/* Dynamic Back Button for sub-flows */}
        {isBackable && (
          <button 
            onClick={() => setView("login")}
            className="mb-5 flex items-center text-sm font-medium tracking-wide text-muted-foreground transition-colors hover:text-primary md:left-8"
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to login
          </button>
        )}

        <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
          <div className="relative z-10 space-y-7">
            {/* HEADER */}
            <div className="space-y-2">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                {view === "login" && "Welcome back"}
                {view === "signup" && "Create account"}
                {view === "verify" && "Verify your email"}
                {view === "forgot-password" && "Reset Password"}
                {view === "reset-password" && "Set New Password"}
              </h2>
              <p className="text-sm font-light leading-relaxed text-muted-foreground">
                {view === "login" && "Enter your email and password to continue."}
                {view === "verify" && `We've sent a 6-digit code to ${verifyEmail || "your email"}.`}
                {view === "forgot-password" && "Enter your email and we'll send you a code to reset your password."}
                {view === "reset-password" && `Enter the code sent to ${resetEmail} and your new password.`}
                {view === "signup" && (
                  source === "portfolio-builder"
                    ? "Create your account to start building your own portfolio."
                    : "Create your account to get started."
                )}
              </p>
            </div>
            
            <Separator className="bg-border/40" />
            
            {/* FORM ROUTING */}
            <div className="space-y-4">
              {view === "login" && (
                <LoginForm 
                  redirectTo={redirectTo} 
                  onRequireVerification={handleRequireVerification} 
                  onForgotPassword={handleForgotPassword}
                />
              )}
              {view === "signup" && (
                <SignupForm 
                  redirectTo={redirectTo} 
                  onRequireVerification={handleRequireVerification} 
                />
              )}
              {view === "verify" && (
                <VerifyForm 
                  email={verifyEmail} 
                  redirectTo={redirectTo} 
                />
              )}
              {view === "forgot-password" && (
                <ForgotPasswordForm 
                  onOtpSent={handleOtpSent}
                />
              )}
              {view === "reset-password" && (
                <ResetPasswordForm 
                  email={resetEmail}
                  onSuccess={handleResetSuccess}
                />
              )}
            </div>
            
            {/* TOGGLE */}
            {isAuthFlow && (
              <>
                <Separator className="bg-border/40" />
                <p className="text-center text-sm font-light text-muted-foreground">
                  {view === "login" ? "Don't have an account? " : "Already have an account? "}
                  <button
                    onClick={() => setView(view === "login" ? "signup" : "login")}
                    className="font-medium text-foreground transition-colors hover:text-primary"
                  >
                    {view === "login" ? "Sign up" : "Log in"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}