"use client"

import { useState } from "react"
import { LinkIcon, PencilIcon, Trash2Icon, UserPlusIcon } from "lucide-react"
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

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
import { toast } from "@/components/ui/toast"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"

import type { Member } from "../api/member"
import { useDeleteMember, useMe, useMemberPage } from "../client/use-member"
import { isOrganizationWide } from "../permissions"
import { propertyRoles } from "../schema"
import { MemberDialog } from "./member-dialog"

const roleFilters = ["Owner", "Admin", ...propertyRoles] as const

// The whole team, or the people of one property.
export function MembersTable({ propertyId, title, description }: { propertyId?: string; title: string; description: string }) {
  const [{ q, role, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    role: parseAsStringLiteral(roleFilters),
    page: parseAsInteger.withDefault(1),
  })
  // Set while the dialog is open. Without a member it adds a new one.
  const [editing, setEditing] = useState<{ member?: Member }>()
  const { data: me } = useMe()
  const { data: members } = useMemberPage({ propertyId, q, role: role ?? undefined, page: String(page) })
  const deleteMember = useDeleteMember()

  if (!members || !me) return <PageSkeleton />

  const canManage = isOrganizationWide(me.role)

  const copyInvite = async (token: string) => {
    await navigator.clipboard.writeText(`${window.location.origin}/invite/${token}`)
    toast.add({ title: "Invite link copied", description: "Anyone with the link can join, so send it only to them.", type: "success" })
  }

  return (
    <Page>
      <PageHeader title={title} description={description}>
        {canManage && (
          <Button onClick={() => setEditing({})}>
            <UserPlusIcon />
            Add person
          </Button>
        )}
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
        <FilterSelect
          label="Role"
          value={role ?? "All"}
          onChange={(value) => setParams({ role: roleFilters.find((item) => item === value) ?? null, page: 1 })}
          options={["All", ...roleFilters]}
        />
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.items.map((person) => (
              <TableRow key={person.id}>
                <TableCell>
                  <TwoLine title={person.name} description={person.email} />
                </TableCell>
                <TableCell className="whitespace-normal">
                  {isOrganizationWide(person.role)
                    ? `${person.role}, every property`
                    : person.properties
                        .filter((link) => !propertyId || link.propertyId === propertyId)
                        .map((link) => (propertyId ? link.role : `${link.role} at ${link.property.name}`))
                        .join(", ") || "No property yet"}
                </TableCell>
                <TableCell>
                  <StatusBadge status={person.status} />
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  {person.inviteToken && (
                    <Button variant="outline" size="sm" onClick={() => copyInvite(person.inviteToken!)}>
                      <LinkIcon />
                      Copy invite link
                    </Button>
                  )}
                  {canManage && person.role !== "Owner" && person.id !== me.id && (
                    <>
                      <Button variant="ghost" size="icon-sm" aria-label={`Change access of ${person.name}`} onClick={() => setEditing({ member: person })}>
                        <PencilIcon />
                      </Button>
                      <ConfirmDialog
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${person.name}`}
                        disabled={deleteMember.isPending}
                        title={`Remove ${person.name}?`}
                        description="They lose access to every property at once."
                        confirm="Remove person"
                        onConfirm={() => deleteMember.mutate(person.id)}
                      >
                        <Trash2Icon />
                      </ConfirmDialog>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {members.items.length === 0 && <TableEmpty columns={4} title="Nobody matches" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={members.total} noun="people" onPageChange={(value) => setParams({ page: value })} />
      </Card>
      {editing && <MemberDialog member={editing.member} onClose={() => setEditing(undefined)} />}
    </Page>
  )
}
