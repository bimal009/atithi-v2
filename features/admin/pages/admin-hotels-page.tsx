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
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { PLANS } from "@/features/plans/api/plans"
import { formatDate } from "@/lib/format"

import { useAdminOrganizations } from "../client/use-admin"
import { AddCreditsDialog } from "../components/add-credits-dialog"

export function AdminHotelsPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: hotels } = useAdminOrganizations({ q, page: String(page) })

  if (!hotels) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Hotels" description="Every organization and what it has paid for." />
      <SearchInput placeholder="Name, email or phone" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Properties</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Paid until</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hotels.items.map(({ id, name, phone, email, createdAt, properties, subscriptions: [latest] }) => (
              <TableRow key={id}>
                <TableCell>
                  <TwoLine title={name} description={phone} />
                </TableCell>
                <TableCell>{email}</TableCell>
                <TableCell className="text-right tabular-nums">{properties.length}</TableCell>
                <TableCell>{latest ? PLANS.find((plan) => plan.id === latest.planId)!.name : "None"}</TableCell>
                <TableCell className="tabular-nums">
                  {latest?.endsAt ? formatDate(latest.endsAt, "d MMM yyyy") : "Not paid"}
                </TableCell>
                <TableCell className="tabular-nums">{formatDate(createdAt, "d MMM yyyy")}</TableCell>
                <TableCell className="text-right">
                  <AddCreditsDialog organizationId={id} name={name} />
                </TableCell>
              </TableRow>
            ))}
            {hotels.items.length === 0 && <TableEmpty columns={7} title="No hotel matches" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={hotels.total} noun="hotels" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}
