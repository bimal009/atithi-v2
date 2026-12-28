"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { InputField } from "@/components/shared/form-fields"
import { AuthShell } from "@/features/auth/components/auth-shell"
import { claimInviteSchema, type ClaimInviteValues } from "@/features/auth/schema"
import { authClient } from "@/lib/auth"

import { useAcceptInvite, useClaimInvite, useInvite } from "../client/use-member"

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
        <SignedOut token={token} />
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

function SignedOut({ token }: { token: string }) {
  const { data: invite, error } = useInvite(token)

  if (error) return <p className="text-sm text-destructive">{error.message}</p>
  if (!invite) return <Skeleton className="h-11 w-full" />
  if (invite.needsPassword) return <SetPassword token={token} invite={invite} />

  return (
    <Link href={`/login?invite=${token}`} className={buttonVariants({ size: "lg" })}>
      Log in to join {invite.organization.name}
    </Link>
  )
}

function SetPassword({
  token,
  invite,
}: {
  token: string
  invite: { name: string; email: string; organization: { name: string } }
}) {
  const router = useRouter()
  const claim = useClaimInvite()
  const form = useForm<ClaimInviteValues>({
    resolver: zodResolver(claimInviteSchema),
    defaultValues: { password: "" },
  })

  const onSubmit = form.handleSubmit(({ password }) =>
    claim.mutate({ token, password }, { onSuccess: () => router.push("/overview") })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        {invite.organization.name} invited {invite.name}. Set a password for {invite.email}.
      </p>
      <InputField
        control={form.control}
        name="password"
        label="New password"
        description="Use 10 characters or more, with a number."
        type="password"
        autoComplete="new-password"
      />
      <Button type="submit" size="lg" disabled={claim.isPending}>
        Set password and join
      </Button>
    </form>
  )
}
