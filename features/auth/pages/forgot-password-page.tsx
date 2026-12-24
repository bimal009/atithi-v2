import { AuthShell } from "../components/auth-shell"
import { ForgotPasswordForm } from "../components/forgot-password-form"

export function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter the email you log in with. We will send a link that works for 30 minutes."
      action={{ label: "Back to login", href: "/login" }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
