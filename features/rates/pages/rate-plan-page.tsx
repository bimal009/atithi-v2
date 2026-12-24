"use client"

import { notFound, useParams } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { useRatePlan } from "../client/use-rates"
import { RatePlanForm } from "../components/rate-plan-form"

export function RatePlanPage() {
  const { base } = usePropertyPath()
  const { ratePlanId } = useParams<{ ratePlanId: string }>()
  const { data: plan } = useRatePlan(ratePlanId)
  const { data: roomTypes } = useSampleRoomTypes()

  if (plan === null) notFound()
  if (!plan || !roomTypes) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/rate-plans`, label: "Rate plans" }}
        title={
          <>
            {plan.name}
            <StatusBadge status={plan.active ? "Active" : "Paused"} />
          </>
        }
      />
      <RatePlanForm plan={plan} roomTypes={roomTypes} />
    </Page>
  )
}
