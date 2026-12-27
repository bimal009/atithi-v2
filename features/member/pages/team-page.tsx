"use client"

import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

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
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { UserAvatar } from "@/components/shared/user-avatar"

import { useMemberPage } from "../client/use-member"
import { InviteMemberDialog } from "../components/invite-member-dialog"
import { teamRoles } from "../schema"

export function TeamPage() {
  const [params, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    role: parseAsString.withDefault("All"),
    page: parseAsInteger.withDefault(1),
  })
  const { data: members } = useMemberPage({ q: params.q, role: params.role, page: String(params.page) })

  if (!members) return <PageSkeleton />

  const matches = members.items.map((member) => ({
    ...member,
    access: member.role === "Owner"
      ? "All properties"
      : member.properties.map((property) => property.name).join(", ") || "No properties",
  }))

  return (
    <Page>
      <PageHeader
        title="Team"
        description="People who work across properties. Front desk and housekeeping are managed inside each property."
      >
        <InviteMemberDialog />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect label="Role" value={params.role} onChange={(role) => setParams({ role, page: 1 })} options={["All", ...teamRoles]} />
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {matches.map((person) => (
              <TableRow key={person.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5 font-medium">
                    <UserAvatar name={person.name} />
                    {person.name}
                  </div>
                </TableCell>
                <TableCell>{person.role}</TableCell>
                <TableCell>{person.access}</TableCell>
                <TableCell>
                  <StatusBadge status={person.status} />
                </TableCell>
              </TableRow>
            ))}
            {matches.length === 0 && <TableEmpty columns={4} title="Nobody matches" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
        <TablePagination page={params.page} total={members.total} noun="people" onPageChange={(page) => setParams({ page })} />
      </Card>
    </Page>
  )
}
