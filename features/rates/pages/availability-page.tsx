"use client"

import { addDays, format, parseISO } from "date-fns"
import { BedDoubleIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useQueryState } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Page, PageHeader } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"

import { useRoomPrices } from "../client/use-rates"
import { PriceForm } from "../components/price-form"
import { PriceTable } from "../components/price-table"

const DAYS_SHOWN = 14
const toIso = (date: Date) => format(date, "yyyy-MM-dd")

export function AvailabilityPage() {
  const { propertyId } = usePropertyPath()
  const [start, setStart] = useQueryState("from")
  const today = toIso(new Date())
  const from = start ?? today
  const dates = Array.from({ length: DAYS_SHOWN }, (_, index) => toIso(addDays(parseISO(from), index)))
  const move = (days: number) => setStart(toIso(addDays(parseISO(from), days)))

  const { data: roomTypes } = useRoomTypes(propertyId)
  const { data: prices } = useRoomPrices(propertyId, from, dates[dates.length - 1])

  return (
    <Page>
      <PageHeader
        title="Prices by date"
        description="Set a different price for festivals, seasons or weekends. Rate plans add to or take from these prices."
      >
        <Button variant="outline" size="icon" aria-label="Earlier dates" onClick={() => move(-DAYS_SHOWN)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" onClick={() => setStart(null)}>
          Today
        </Button>
        <Button variant="outline" size="icon" aria-label="Later dates" onClick={() => move(DAYS_SHOWN)}>
          <ChevronRightIcon />
        </Button>
      </PageHeader>

      {!roomTypes || !prices ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : roomTypes.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BedDoubleIcon />
            </EmptyMedia>
            <EmptyTitle>Add a room type first</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="py-0">
            <PriceTable roomTypes={roomTypes} dates={dates} prices={prices} />
          </Card>
          <SectionCard title="Set prices">
            <PriceForm roomTypes={roomTypes} today={today} />
          </SectionCard>
        </div>
      )}
    </Page>
  )
}
