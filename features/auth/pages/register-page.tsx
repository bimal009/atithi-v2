import { AuthShell } from "../components/auth-shell"
import { GoogleButton } from "../components/google-button"
import { RegisterForm } from "../components/register-form"

export function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Set up your first property in about ten minutes. No card needed."
      action={{ text: "Already have an account?", label: "Sign in", href: "/login" }}
    >
      <GoogleButton verb="Sign up" href="/onboarding" />
      <RegisterForm />
    </AuthShell>
  )
}
