"use client"

import { PrinterIcon, UserCheckIcon } from "lucide-react"
import { useQueryStates, parseAsString } from "nuqs"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DemoButton } from "@/components/shared/demo-button"
import { FilterSelect } from "@/components/shared/filters"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { cleaningStatuses } from "@/features/room/schema"

import { useHousekeeping } from "../client/use-housekeeping"
import { CleaningCard } from "../components/cleaning-card"

export function HousekeepingPage() {
  const [params, setParams] = useQueryStates({
    floor: parseAsString.withDefault("All"),
    cleaner: parseAsString.withDefault("All"),
  })
  const { data } = useHousekeeping()

  if (!data) return <PageSkeleton />

  const tasks = data.tasks.filter(
    (task) =>
      (params.floor === "All" || `${Math.floor(task.room / 100)}` === params.floor) &&
      (params.cleaner === "All" || task.cleaner === params.cleaner)
  )
  const dirty = data.tasks.filter((task) => task.status === "Dirty").length

  return (
    <Page>
      <PageHeader title="Housekeeping" description={`${dirty} rooms still to clean today.`}>
        <Button variant="outline" onClick={() => window.print()}>
          <PrinterIcon />
          Print sheet
        </Button>
        <DemoButton variant="default">
          <UserCheckIcon />
          Assign rooms
        </DemoButton>
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect label="Floor" value={params.floor} onChange={(floor) => setParams({ floor })} options={["All", "1", "2", "3"]} />
        <FilterSelect
          label="Cleaner"
          value={params.cleaner}
          onChange={(cleaner) => setParams({ cleaner })}
          options={["All", ...data.team.map((person) => person.name)]}
        />
      </div>
      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cleaningStatuses.map((status) => {
          const column = tasks.filter((task) => task.status === status)
          return (
            <section key={status} aria-label={status} className="flex flex-col gap-2.5">
              <div className="flex h-8 items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-sm font-semibold tabular-nums">{column.length}</span>
              </div>
              {column.map((task) => (
                <CleaningCard key={task.room} task={task} />
              ))}
              {column.length === 0 && (
                <p className="rounded-2xl border border-dashed border-input p-5 text-center text-sm text-muted-foreground">
                  No rooms here
                </p>
              )}
            </section>
          )
        })}
      </div>
      <SectionCard title="Team today" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cleaner</TableHead>
              <TableHead className="text-right">Assigned</TableHead>
              <TableHead className="text-right">Done</TableHead>
              <TableHead>Now in</TableHead>
              <TableHead className="text-right">Average per room</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {data.team.map((person) => (
              <TableRow key={person.name}>
                <TableCell className="font-medium">{person.name}</TableCell>
                <TableCell className="text-right">{person.assigned}</TableCell>
                <TableCell className="text-right">{person.done}</TableCell>
                <TableCell>{person.now}</TableCell>
                <TableCell className="text-right">{person.average}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
    </Page>
  )
}
