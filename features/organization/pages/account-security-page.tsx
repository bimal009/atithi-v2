"use client"

import { format } from "date-fns"

import { authClient } from "@/lib/auth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SectionCard } from "@/components/shared/section-card"

import { ChangePasswordForm } from "@/features/auth/components/change-password-form"

import { useEndSession, useSessions } from "../client/use-organization"

// "Chrome on Windows" from a browser's user agent string.
function deviceName(userAgent?: string | null) {
  const browser = userAgent?.match(/Edg|OPR|Firefox|Chrome|Safari/)?.[0]
  const system = userAgent?.match(/Windows|Android|iPhone|iPad|Mac|Linux/)?.[0]
  if (!browser || !system) return "Unknown device"
  return `${browser.replace("Edg", "Edge").replace("OPR", "Opera")} on ${system}`
}

export function AccountSecurityPage() {
  const { data: sessions } = useSessions()
  const endSession = useEndSession()
  const { data: me } = authClient.useSession()

  if (!sessions) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Account security"
        description={me ? `For your own login, ${me.user.email}.` : "For your own login."}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <SectionCard title="Password">
          <ChangePasswordForm />
        </SectionCard>
        <SectionCard title="Two-step login">
          <p className="text-sm text-muted-foreground">
            Not available yet. Your account is protected by your password only.
          </p>
        </SectionCard>
      </div>
      <SectionCard title="Where you are logged in" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Device</TableHead>
              <TableHead>IP address</TableHead>
              <TableHead>Last active</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => {
              const device = deviceName(session.userAgent)
              return (
              <TableRow key={session.id}>
                <TableCell className="font-medium">{device}</TableCell>
                <TableCell>{session.ipAddress || "Unknown"}</TableCell>
                <TableCell>{session.current ? "This device" : format(session.updatedAt, "d MMM, HH:mm")}</TableCell>
                <TableCell className="text-right">
                  {!session.current && (
                    <ConfirmDialog
                      title={`Log out ${device}?`}
                      description="That device will need your password to get back in."
                      confirm="Log out"
                      onConfirm={() => endSession.mutate(session.token)}
                      variant="outline"
                      size="sm"
                      disabled={endSession.isPending}
                    >
                      Log out
                    </ConfirmDialog>
                  )}
                </TableCell>
              </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </SectionCard>
    </Page>
  )
}
