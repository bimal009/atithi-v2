"use client"

import Link from "next/link"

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
import { SectionCard } from "@/components/shared/section-card"
import { TwoLine } from "@/components/shared/two-line"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useOccupancy } from "../client/use-portfolio"

const LEVELS = [
  { label: "Under 60%", min: 0, className: "bg-accent" },
  { label: "60 to 79%", min: 60, className: "bg-primary/30" },
  { label: "80 to 94%", min: 80, className: "bg-primary/60" },
  { label: "95% or more", min: 95, className: "bg-primary text-primary-foreground" },
]

const events = [
  { date: "25 Dec", title: "Christmas", description: "High demand in Pokhara and Kathmandu" },
  { date: "30 Dec", title: "Tamu Lhosar", description: "Public holiday, Pokhara fills early" },
  { date: "31 Dec", title: "New Year street festival", description: "Lakeside, Pokhara" },
]

export function PortfolioCalendarPage() {
  const { data } = useOccupancy()

  if (!data) return <PageSkeleton />

  const fullNights = data.rows
    .flatMap(({ property, sold }) =>
      sold.map((count, index) => ({
        property,
        date: data.days[index],
        left: property.rooms - count,
        share: count / property.rooms,
      }))
    )
    .filter((night) => night.share >= 0.95)
    .slice(0, 5)

  return (
    <Page>
      <PageHeader
        title="Portfolio calendar"
        description="Rooms sold per property each night. Select a cell to open that property on that date."
      />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Property</TableHead>
              {data.days.map((day) => (
                <TableHead key={day} className="px-1 text-center last:pr-3">
                  {formatDate(day, "EEE")}
                  <span className="block font-semibold text-foreground tabular-nums">
                    {formatDate(day, "d")}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map(({ property, sold }) => (
              <TableRow key={property.id} className="hover:bg-transparent">
                <TableCell>
                  <TwoLine title={property.name} description={`${property.rooms} rooms`} />
                </TableCell>
                {sold.map((count, index) => {
                  const share = Math.round((count / property.rooms) * 100)
                  const level = LEVELS.findLast((item) => share >= item.min)!
                  return (
                    <TableCell key={data.days[index]} className="px-0.5 last:pr-3">
                      <Link
                        href={`/properties/${property.id}/calendar?from=${data.days[index]}`}
                        className={cn(
                          "block min-w-14 rounded-md py-1.5 text-center tabular-nums hover:opacity-85",
                          level.className
                        )}
                      >
                        <span className="block text-sm leading-4 font-semibold">{share}%</span>
                        <span className="block text-xs">{property.rooms - count} free</span>
                      </Link>
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-wrap gap-4 border-t px-5 py-3 text-xs text-muted-foreground">
          {LEVELS.map((level) => (
            <span key={level.label} className="inline-flex items-center gap-1.5">
              <span className={cn("h-3 w-4 rounded-sm", level.className)} />
              {level.label}
            </span>
          ))}
        </div>
      </Card>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <SectionCard title="Events and holidays">
          <ul className="flex flex-col gap-3 text-sm">
            {events.map((event) => (
              <li key={event.title} className="flex gap-3">
                <span className="w-14 shrink-0 text-muted-foreground tabular-nums">{event.date}</span>
                <TwoLine title={event.title} description={event.description} />
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Nearly full nights" flush>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Night</TableHead>
                <TableHead>Property</TableHead>
                <TableHead className="text-right">Rooms left</TableHead>
                <TableHead>
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fullNights.map((night) => (
                <TableRow key={night.property.id + night.date}>
                  <TableCell>{formatDate(night.date, "EEE d MMM")}</TableCell>
                  <TableCell>{night.property.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{night.left}</TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/properties/${night.property.id}/availability`}
                      className="font-medium text-primary hover:underline"
                    >
                      Adjust price
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      </div>
    </Page>
  )
}
