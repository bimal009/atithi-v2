"use client"

import Link from "next/link"
import { UserPlusIcon } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

import { buttonVariants } from "@/components/ui/button"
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
import { usePropertyPath } from "@/hooks/use-property-path"

import { useStaff } from "../client/use-staff"
import { ROLE_ACCESS, staffRoles } from "../schema"

export function StaffPage() {
  const { base } = usePropertyPath()
  const [params, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    role: parseAsString.withDefault("All"),
  })
  const { data: staff } = useStaff()

  if (!staff) return <PageSkeleton />

  const matches = staff.filter(
    (person) =>
      `${person.name} ${person.phone ?? ""}`.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.role === "All" || person.role === params.role)
  )

  return (
    <Page>
      <PageHeader
        title="Staff"
        description={`${staff.length} people can use Hi Atithi at this property. Roles decide what each person sees.`}
      >
        <Link href={`${base}/staff/invite`} className={buttonVariants()}>
          <UserPlusIcon />
          Invite staff
        </Link>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Name or phone" value={params.q} onChange={(q) => setParams({ q })} />
        <FilterSelect label="Role" value={params.role} onChange={(role) => setParams({ role })} options={["All", ...staffRoles]} />
      </div>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Can use</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last active</TableHead>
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
                <TableCell className="tabular-nums">{person.phone ?? "Not added"}</TableCell>
                <TableCell className="min-w-56 whitespace-normal text-muted-foreground">{ROLE_ACCESS[person.role].can.join(", ")}</TableCell>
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
