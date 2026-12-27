"use client"

import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
import { SearchInput } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { formatDate } from "@/lib/format"

import { useAdminUsers, useBanUser } from "../client/use-admin"

export function AdminUsersPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: users } = useAdminUsers({ q, page: String(page) })
  const ban = useBanUser()

  if (!users) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Users" description="Everyone with an account." />
      <SearchInput placeholder="Name or email" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Hotel</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.items.map(({ id, name, email, role, banned, createdAt, organization }) => (
              <TableRow key={id}>
                <TableCell>
                  <TwoLine title={name} description={email} />
                </TableCell>
                <TableCell>{organization?.name ?? "None"}</TableCell>
                <TableCell className="capitalize">{role}</TableCell>
                <TableCell className="tabular-nums">{formatDate(createdAt, "d MMM yyyy")}</TableCell>
                <TableCell>
                  <StatusBadge status={banned ? "Suspended" : "Active"} />
                </TableCell>
                <TableCell className="text-right">
                  {banned ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={ban.isPending}
                      onClick={() => ban.mutate({ userId: id, banned: false })}
                    >
                      Restore
                    </Button>
                  ) : (
                    role !== "admin" && (
                      <ConfirmDialog
                        title={`Suspend ${name}?`}
                        description="They are signed out and cannot use Hi Atithi until you restore them."
                        confirm="Suspend"
                        onConfirm={() => ban.mutate({ userId: id, banned: true })}
                        variant="outline"
                        size="sm"
                        disabled={ban.isPending}
                      >
                        Suspend
                      </ConfirmDialog>
                    )
                  )}
                </TableCell>
              </TableRow>
            ))}
            {users.items.length === 0 && <TableEmpty columns={6} title="Nobody matches" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={users.total} noun="users" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}
