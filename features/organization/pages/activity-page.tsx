"use client"

import { Fragment } from "react"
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
import { ExportButton } from "@/components/shared/export-button"
import { FilterSelect, SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { UserAvatar } from "@/components/shared/user-avatar"

import { useActivity } from "../client/use-organization"

export function ActivityPage() {
  const [params, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    property: parseAsString.withDefault("All"),
  })
  const { data: entries } = useActivity()

  if (!entries) return <PageSkeleton />

  const matches = entries.filter(
    (entry) =>
      `${entry.person} ${entry.action}`.toLowerCase().includes(params.q.toLowerCase()) &&
      (params.property === "All" || entry.property === params.property)
  )

  const days = [...new Set(matches.map((entry) => entry.time.split(", ")[0]))]

  return (
    <Page>
      <PageHeader
        title="Activity log"
        description="Who changed what, kept for 12 months. Entries cannot be edited or removed."
      >
        <ExportButton
          file="activity-log"
          rows={matches.map((entry) => ({ When: entry.time, Person: entry.person, Action: entry.action, Property: entry.property, From: entry.from }))}
        />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Person, booking or action" value={params.q} onChange={(q) => setParams({ q })} />
        <FilterSelect
          label="Property"
          value={params.property}
          onChange={(property) => setParams({ property })}
          options={["All", ...new Set(entries.map((entry) => entry.property))]}
        />
      </div>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Time</TableHead>
              <TableHead>Person</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>From</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {days.map((day) => (
              <Fragment key={day}>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead scope="colgroup" colSpan={5} className="h-9 font-semibold text-foreground">
                    {day}
                  </TableHead>
                </TableRow>
                {matches
                  .filter((entry) => entry.time.startsWith(`${day}, `))
                  .map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="text-muted-foreground tabular-nums">{entry.time.split(", ")[1]}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium">
                          <UserAvatar name={entry.person} className="size-6" />
                          {entry.person}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-72 whitespace-normal">{entry.action}</TableCell>
                      <TableCell>{entry.property}</TableCell>
                      <TableCell>{entry.from}</TableCell>
                    </TableRow>
                  ))}
              </Fragment>
            ))}
            {matches.length === 0 && <TableEmpty columns={5} title="No entries match" onClear={() => setParams(null)} />}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
