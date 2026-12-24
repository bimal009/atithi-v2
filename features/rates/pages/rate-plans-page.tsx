"use client"

import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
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
import { StatusBadge } from "@/components/shared/status-badge"
import { formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import { useSampleRoomTypes } from "@/features/room-type/client/use-room-type"

import { planPrice } from "../api/rates"
import { useRatePlans } from "../client/use-rates"
import type { RatePlan } from "../schema"

function priceRule(plan: RatePlan) {
  if (plan.priceMode !== "Follow another plan") return "Base price"
  const sign = plan.adjustment.startsWith("Less") ? "less" : "plus"
  const amount = plan.adjustment.endsWith("percentage")
    ? `${plan.amount}%`
    : `NPR ${formatNumber(plan.amount)}`
  return `Room only, ${sign} ${amount}`
}

export function RatePlansPage() {
  const { base } = usePropertyPath()
  const { data: plans } = useRatePlans()
  const { data: roomTypes } = useSampleRoomTypes()

  if (!plans || !roomTypes) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Rate plans"
        description="A rate plan is a price plus its rules. Plans follow the Room only price, so you change one number and the rest move with it."
      >
        <Link href={`${base}/rate-plans/new`} className={buttonVariants()}>
          <PlusIcon />
          Add rate plan
        </Link>
      </PageHeader>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rate plan</TableHead>
              <TableHead>Price rule</TableHead>
              <TableHead>Includes</TableHead>
              <TableHead>Cancellation</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.map((plan) => (
              <TableRow key={plan.id}>
                <TableCell>
                  <Link href={`${base}/rate-plans/${plan.id}`} className="font-medium hover:underline">
                    {plan.name}
                  </Link>
                </TableCell>
                <TableCell>{priceRule(plan)}</TableCell>
                <TableCell>{plan.breakfast ? "Breakfast" : "Nothing extra"}</TableCell>
                <TableCell>{plan.cancellation}</TableCell>
                <TableCell>
                  <StatusBadge status={plan.active ? "Active" : "Paused"} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <SectionCard title="What guests pay per night" description="Before tax" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rate plan</TableHead>
              {roomTypes.map((type) => (
                <TableHead key={type.id} className="text-right">
                  {type.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {plans
              .filter((plan) => plan.active)
              .map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>{plan.name}</TableCell>
                  {roomTypes.map((type) => (
                    <TableCell key={type.id} className="text-right">
                      {formatNumber(planPrice(plan, type.rate))}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </SectionCard>
    </Page>
  )
}
