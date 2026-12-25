"use client"

import Link from "next/link"
import { UploadIcon } from "lucide-react"
import { useQueryStates } from "nuqs"

import { Badge } from "@/components/ui/badge"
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
import { DemoButton } from "@/components/shared/demo-button"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { UserAvatar } from "@/components/shared/user-avatar"
import { PAGE_SIZE } from "@/lib/constants"
import { formatDate, formatNumber } from "@/lib/format"

import { guestSummary } from "../api/guests"
import { useGuests } from "../client/use-guests"
import { AddGuestDialog } from "../components/add-guest-dialog"
import { guestGroups } from "../schema"
import { guestParams } from "../search-params"

export function GuestsPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [params, setParams] = useQueryStates(guestParams)
  const { data: guests } = useGuests(propertyId)

  if (!guests) return <PageSkeleton />

  const rows = guests.map((guest) => ({ ...guest, ...guestSummary(guest) }))
  const matches = rows.filter(
    (guest) =>
      `${guest.name} ${guest.phone}`.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.group === "All" || guest.group === params.group)
  )

  return (
    <Page>
      <PageHeader
        title="Guests"
        description="Everyone who has stayed or booked with you. Contact details stay private to your team."
      >
        <DemoButton>
          <UploadIcon />
          Import
        </DemoButton>
        <AddGuestDialog propertyId={propertyId} />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Name or phone" value={params.q} onChange={(q) => setParams({ q, page: 1 })} />
        <FilterSelect
          label="Group"
          value={params.group}
          onChange={(group) => setParams({ group, page: 1 })}
          options={["All", ...guestGroups]}
        />
      </div>
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Guest</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>From</TableHead>
              <TableHead className="text-right">Stays</TableHead>
              <TableHead>Latest stay</TableHead>
              <TableHead className="text-right">Spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {matches
              .slice((params.page - 1) * PAGE_SIZE, params.page * PAGE_SIZE)
              .map((guest) => (
                <TableRow key={guest.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={guest.name} />
                      <Link href={`${base}/guests/${guest.id}`} className="font-medium hover:underline">
                        {guest.name}
                      </Link>
                      {guest.group !== "New" && (
                        <Badge variant={guest.group === "VIP" ? "accent" : "secondary"}>
                          {guest.group}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{guest.phone}</TableCell>
                  <TableCell>{guest.nationality}</TableCell>
                  <TableCell className="text-right">{guest.stays}</TableCell>
                  <TableCell>{guest.lastStay ? formatDate(guest.lastStay, "d MMM yyyy") : "-"}</TableCell>
                  <TableCell className="text-right">{formatNumber(guest.spent)}</TableCell>
                </TableRow>
              ))}
            {matches.length === 0 && <TableEmpty columns={6} title="No guests match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
        <TablePagination
          page={params.page}
          total={matches.length}
          noun="guests"
          onPageChange={(page) => setParams({ page })}
        />
      </Card>
    </Page>
  )
}
