import { AuthShell } from "../components/auth-shell";
import { GoogleButton } from "../components/google-button";
import { LoginForm } from "../components/login-form";

export function LoginPage() {
  return (
    <AuthShell
      title="Log in to your account"
      description="Manage your rooms, bookings and guests."
      action={{
        text: "New to Hi Atithi?",
        label: "Create account",
        href: "/register",
      }}
    >
      <GoogleButton verb="Log in" href="/overview" />
      <LoginForm />
    </AuthShell>
  );
}
