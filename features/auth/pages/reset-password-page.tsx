import { AuthShell } from "../components/auth-shell"
import { ResetPasswordForm } from "../components/reset-password-form"

export function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      description="This will log you out on all other devices."
      action={{ label: "Back to login", href: "/login" }}
    >
      <ResetPasswordForm />
    </AuthShell>
  )
}
