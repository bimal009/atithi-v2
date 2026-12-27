"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthShell } from "@/features/auth/components/auth-shell"
import { authClient } from "@/lib/auth"

import { useAcceptInvite, useInvite } from "../client/use-member"

export function InvitePage({ token }: { token: string }) {
  const { data: session, isPending } = authClient.useSession()

  return (
    <AuthShell
      title="Join your team"
      description="Someone invited you to work with them on Hi Atithi."
      action={{ text: "Not invited?", label: "Create your own hotel", href: "/register" }}
    >
      {isPending ? (
        <Skeleton className="h-11 w-full" />
      ) : session ? (
        <Join token={token} email={session.user.email} />
      ) : (
        <div className="flex flex-col gap-3">
          <Link href={`/register?invite=${token}`} className={buttonVariants({ size: "lg" })}>
            Create account
          </Link>
          <Link href={`/login?invite=${token}`} className={buttonVariants({ size: "lg", variant: "outline" })}>
            I have an account
          </Link>
        </div>
      )}
    </AuthShell>
  )
}

function Join({ token, email }: { token: string; email: string }) {
  const router = useRouter()
  const { data: invite, error } = useInvite(token)
  const accept = useAcceptInvite()

  if (error) return <p className="text-sm text-destructive">{error.message}</p>
  if (!invite) return <Skeleton className="h-11 w-full" />

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {invite.organization.name} invited {invite.name}. You are signed in as {email}.
      </p>
      <Button size="lg" disabled={accept.isPending} onClick={() => accept.mutate(token, { onSuccess: () => router.push("/overview") })}>
        Join {invite.organization.name}
      </Button>
    </div>
  )
}
