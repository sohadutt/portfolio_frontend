import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { loginUser, loginWithGoogle } from "@/helper/functions"
import { toast } from "sonner"
import { Loader2, ArrowRight } from "lucide-react"

// 1. Import the custom hook instead of the component
import { useGoogleLogin } from '@react-oauth/google'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// Custom SVG that behaves exactly like a Lucide icon
const GoogleIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    className={className}
    fill="currentColor"
  >
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
)

export default function LoginForm({ redirectTo = "/dashboard", onRequireVerification, onForgotPassword }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [errorMessage, setErrorMessage] = useState("")

  const handleChange = (e) => {
    setErrorMessage("")
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const username = formData.username.trim()
    if (!username) return setErrorMessage("Enter your username.")
    setErrorMessage("")
    setLoading(true)

    try {
      await loginUser({ username, password: formData.password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      if (/verif|inactive/i.test(error.message) && onRequireVerification) {
        const email = error.details?.email ?? error.details?.data?.email
        onRequireVerification(typeof email === "string" && email.includes("@") ? email : "")
      } else if (error.status === 401 || error.status === 400) {
        setErrorMessage("Check your username and password.")
      } else {
        setErrorMessage(error.message || "Couldn’t log in. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  // --- CUSTOM SHADCN GOOGLE SIGN-IN ---
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      try {
        await loginWithGoogle(tokenResponse.access_token);
        navigate(redirectTo, { replace: true });
      } catch (error) {
         console.error("Google Login Error:", error);
         toast.error("Google authentication failed.");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      toast.error("Google sign-in was interrupted.");
    }
  });

  return (
    <div className="space-y-8">
      
      {/* --- CINEMATIC FORM --- */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2.5">
          <Label htmlFor="login-username" className="text-sm font-medium tracking-wide text-foreground/90 ml-1">
            Username
          </Label>
          <Input 
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required 
            value={formData.username}
            onChange={handleChange}
            className="h-12 rounded-xl border-border/40 bg-card/30 font-light backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40 shadow-none"
            disabled={loading || googleLoading}
          />
        </div>
        
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <Label htmlFor="login-password" className="text-sm font-medium tracking-wide text-foreground/90">
              Password
            </Label>
            <button 
              type="button"
              onClick={onForgotPassword}
              className="text-xs font-light tracking-wide text-muted-foreground transition-colors duration-300 hover:text-primary"
              disabled={loading || googleLoading}
            >
              Forgot password?
            </button>
          </div>
          <Input 
            id="login-password" 
            name="password" 
            type="password" 
            autoComplete="current-password"
            placeholder="••••••••"
            required 
            value={formData.password}
            onChange={handleChange}
            className="h-12 rounded-xl border-border/40 bg-card/30 font-light backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:border-primary/50 focus-visible:ring-1 focus-visible:ring-primary/40 shadow-none"
            disabled={loading || googleLoading}
          />
        </div>

        {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
        <Button 
          type="submit" 
          className="mt-4 h-12 w-full rounded-full font-medium transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:shadow-[0_0_25px_0_color-mix(in_oklch,var(--primary)_40%,transparent)]" 
          disabled={loading || googleLoading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 size-5 animate-spin" />
              Logging in…
            </>
          ) : (
            <>
              Log in
              <ArrowRight className="ml-2 size-5" />
            </>
          )}
        </Button>
      </form>
      {import.meta.env.VITE_GOOGLE_CLIENT_ID && <>

      {/* --- DIVIDER --- */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/20" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase tracking-[0.2em] font-medium">
          <span className="bg-background px-4 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>

      {/* --- CINEMATIC GOOGLE BUTTON --- */}
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full rounded-full border-border/40 bg-card/20 font-medium backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-card/40 hover:border-primary/30 hover:text-primary shadow-none"
        onClick={() => triggerGoogleLogin()}
        disabled={loading || googleLoading}
      >
        {googleLoading ? (
          <Loader2 className="mr-2 size-5 animate-spin" />
        ) : (
          <GoogleIcon className="mr-2 size-5" />
        )}
        Continue with Google
      </Button>
      </>}

    </div>
  )
}
