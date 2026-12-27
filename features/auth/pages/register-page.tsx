import { AuthShell } from "../components/auth-shell"
import { GoogleButton } from "../components/google-button"
import { RegisterForm } from "../components/register-form"

export function RegisterPage({ invite }: { invite?: string }) {
  return (
    <AuthShell
      title="Create your account"
      description="Set up your first property in about ten minutes. No card needed."
      action={{ text: "Already have an account?", label: "Sign in", href: invite ? `/login?invite=${invite}` : "/login" }}
    >
      <GoogleButton verb="Sign up" href={invite ? `/invite/${invite}` : "/onboarding"} />
      <RegisterForm next={invite ? `/invite/${invite}` : "/onboarding"} />
    </AuthShell>
  )
}
