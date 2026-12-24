"use client"

import { ShieldCheckIcon, ShieldXIcon } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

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
import { UserAvatar } from "@/components/shared/user-avatar"

import { useTeam } from "../client/use-organization"
import { InviteMemberDialog } from "../components/invite-member-dialog"
import { teamRoles } from "../schema"

export function TeamPage() {
  const [params, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    role: parseAsString.withDefault("All"),
  })
  const { data: team } = useTeam()

  if (!team) return <PageSkeleton />

  const matches = team.filter(
    (person) =>
      person.name.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.role === "All" || person.role === params.role)
  )

  return (
    <Page>
      <PageHeader
        title="Team"
        description="People who work across properties. Front desk and housekeeping are managed inside each property."
      >
        <InviteMemberDialog />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by name" value={params.q} onChange={(q) => setParams({ q })} />
        <FilterSelect label="Role" value={params.role} onChange={(role) => setParams({ role })} options={["All", "Owner", ...teamRoles]} />
      </div>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Two-step login</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {matches.map((person) => (
              <TableRow key={person.name}>
                <TableCell>
                  <div className="flex items-center gap-2.5 font-medium">
                    <UserAvatar name={person.name} />
                    {person.name}
                  </div>
                </TableCell>
                <TableCell>{person.role}</TableCell>
                <TableCell>{person.access}</TableCell>
                <TableCell>
                  {person.twoStep ? (
                    <span className="inline-flex items-center gap-1.5 text-success">
                      <ShieldCheckIcon className="size-4" />
                      On
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-warning">
                      <ShieldXIcon className="size-4" />
                      Off
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <StatusBadge status={person.status} />
                </TableCell>
                <TableCell>{person.lastActive}</TableCell>
              </TableRow>
            ))}
            {matches.length === 0 && <TableEmpty columns={6} title="Nobody matches" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
