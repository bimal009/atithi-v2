"use client"

import { addDays, format, isValid, parseISO } from "date-fns"
import { BedDoubleIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useQueryState } from "nuqs"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Page, PageHeader } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { SectionCard } from "@/components/shared/section-card"
import { TablePagination } from "@/components/shared/table-pagination"
import { Can } from "@/features/member/components/can"

import { useRoomPrices } from "../client/use-rates"
import { PriceForm } from "../components/price-form"
import { PriceTable } from "../components/price-table"

const DAYS_SHOWN = 14
const toIso = (date: Date) => format(date, "yyyy-MM-dd")

export function AvailabilityPage({ propertyId }: { propertyId: string }) {
  const [start, setStart] = useQueryState("from")
  const today = toIso(new Date())
  const from = start && isValid(parseISO(start)) ? start : today
  const dates = Array.from({ length: DAYS_SHOWN }, (_, index) => toIso(addDays(parseISO(from), index)))
  const move = (days: number) => setStart(toIso(addDays(parseISO(from), days)))

  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const { data: grid } = useRoomPrices(propertyId, {
    from,
    to: dates[dates.length - 1],
    q: search,
    page: String(page),
  })

  return (
    <Page>
      <PageHeader
        title="Prices by date"
        description="Set a different price for festivals, seasons or weekends. Rate plans add to or take from these prices."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          placeholder="Search room types"
          value={search}
          onChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Earlier dates" onClick={() => move(-DAYS_SHOWN)}>
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" onClick={() => setStart(null)}>
            Today
          </Button>
          <Button variant="outline" size="icon" aria-label="Later dates" onClick={() => move(DAYS_SHOWN)}>
            <ChevronRightIcon />
          </Button>
        </div>
      </div>

      {!grid ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-112 rounded-xl" />
        </div>
      ) : grid.total === 0 && !search ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BedDoubleIcon />
            </EmptyMedia>
            <EmptyTitle>Add a room type first</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="gap-0 py-0">
            {grid.items.length > 0 ? (
              <PriceTable roomTypes={grid.items} dates={dates} />
            ) : (
              <p className="p-5 text-sm text-muted-foreground">No room type matches.</p>
            )}
            <TablePagination page={page} total={grid.total} noun="room types" onPageChange={setPage} />
          </Card>
          <Can part="prices">
            <SectionCard title="Set prices">
              <PriceForm roomTypes={grid.items} today={today} />
            </SectionCard>
          </Can>
        </div>
      )}
    </Page>
  )
}
