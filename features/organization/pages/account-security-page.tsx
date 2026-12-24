"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmButton } from "@/components/shared/confirm-button"
import { DemoButton } from "@/components/shared/demo-button"
import { SectionCard } from "@/components/shared/section-card"
import { SettingRow } from "@/components/shared/setting-row"
import { StatusBadge } from "@/components/shared/status-badge"

import { useEndSession, useSessions } from "../client/use-organization"
import { ChangePasswordForm } from "../components/change-password-form"

export function AccountSecurityPage() {
  const { data: sessions } = useSessions()
  const endSession = useEndSession()

  if (!sessions) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Account security"
        description="For your own login, bimal@pandeyhospitality.com.np."
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <SectionCard title="Password">
          <ChangePasswordForm />
        </SectionCard>
        <SectionCard title="Two-step login" action={<StatusBadge status="Active" />}>
          <SettingRow label="Authenticator app" description="Added 4 November 2026.">
            <DemoButton size="sm">Replace</DemoButton>
          </SettingRow>
          <SettingRow label="Recovery codes" description="8 of 10 left.">
            <DemoButton size="sm">Show codes</DemoButton>
          </SettingRow>
        </SectionCard>
      </div>
      <SectionCard title="Where you are logged in" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Device</TableHead>
              <TableHead>Place</TableHead>
              <TableHead>Last active</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session, index) => (
              <TableRow key={session.id}>
                <TableCell className="font-medium">{session.device}</TableCell>
                <TableCell>{session.place}</TableCell>
                <TableCell>{session.lastActive}</TableCell>
                <TableCell className="text-right">
                  {index > 0 && (
                    <ConfirmButton
                      title={`Log out ${session.device}?`}
                      description="That device will need your password to get back in."
                      confirm="Log out"
                      onConfirm={() => endSession.mutate(session.id)}
                      variant="outline"
                      size="sm"
                      disabled={endSession.isPending}
                    >
                      Log out
                    </ConfirmButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
    </Page>
  )
}
