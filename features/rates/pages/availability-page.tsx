"use client"

import { CalendarOffIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DemoButton } from "@/components/shared/demo-button"
import { SectionCard } from "@/components/shared/section-card"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useAvailability } from "../client/use-rates"
import { AvailabilityForm } from "../components/availability-form"
import { AvailabilityTable } from "../components/availability-table"

export function AvailabilityPage() {
  const { data: roomTypes } = useSampleRoomTypes()
  const { data: availability } = useAvailability()

  if (!roomTypes || !availability) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Availability and prices"
        description="Change how many rooms you sell, at what price, and with which rules. Changes show on your website."
      >
        <DemoButton>
          <CalendarOffIcon />
          Close dates
        </DemoButton>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="py-0">
          <AvailabilityTable roomTypes={roomTypes} availability={availability} />
        </Card>
        <SectionCard title="Edit several dates">
          <AvailabilityForm roomTypes={roomTypes} />
        </SectionCard>
      </div>
    </Page>
  )
}
