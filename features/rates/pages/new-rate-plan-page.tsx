"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { RatePlanForm } from "../components/rate-plan-form"

export function NewRatePlanPage() {
  const { base } = usePropertyPath()
  const { data: roomTypes } = useSampleRoomTypes()

  if (!roomTypes) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/rate-plans`, label: "Rate plans" }}
        title="Add rate plan"
        description="Start from the Room only price, then set the rules."
      />
      <RatePlanForm roomTypes={roomTypes} />
    </Page>
  )
}
