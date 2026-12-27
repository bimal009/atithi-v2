"use client"

import { useState } from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatNpr, formatNumber, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

import { PLANS } from "../api/plans"
import type { BillingPeriod, Plan } from "../schema"
import { CreditRates } from "./credit-rates"

const PERIODS: { value: BillingPeriod; label: string; note: string }[] = [
  { value: "halfYearly", label: "6 months", note: "for 6 months, plus VAT" },
  { value: "yearly", label: "1 year", note: "for 1 year, plus VAT" },
]

export function PlanTable({ renderAction }: { renderAction: (plan: Plan, period: BillingPeriod) => React.ReactNode }) {
  const [period, setPeriod] = useState<BillingPeriod>("halfYearly")
  const { note } = PERIODS.find((option) => option.value === period)!

  return (
    <div className="@container">
      <Tabs value={period} onValueChange={(value) => setPeriod(value as BillingPeriod)} className="items-center">
        <TabsList aria-label="Billing period">
          {PERIODS.map((option) => (
            <TabsTrigger key={option.value} value={option.value} className="px-5">
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="mt-8 grid gap-4 @3xl:grid-cols-3">
        {PLANS.map((plan) => (
          <section
            key={plan.id}
            aria-label={plan.name}
            className={cn(
              "flex flex-col panel p-6 @5xl:p-8",
              plan.recommended && "border-primary ring-1 ring-primary"
            )}
          >
            <div className="flex h-6 items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              {plan.recommended && <Badge>Recommended</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground @3xl:min-h-10">{plan.description}</p>
            <p className="mt-6 text-4xl font-semibold tracking-tight tabular-nums">
              {formatNpr(plan[period])}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{note}</p>
            <div className="mt-6">{renderAction(plan, period)}</div>
            <ul className="mt-6 flex flex-col gap-3 border-t pt-6 text-sm">
              {[
                plan.properties === 1 ? "1 property" : `${plan.properties} properties`,
                `${plural(plan.rooms, "room")} and ${plural(plan.members, "team member")}`,
                `${formatNumber(plan.credits)} credits a month`,
                ...plan.features.filter((feature) => !feature.includes("credits")),
              ].map((feature) => (
                <li key={feature} className="flex gap-3">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            {plan.extraProperty && (
              <p className="mt-auto pt-6 text-sm text-muted-foreground">
                Extra property: {formatNpr(plan.extraProperty[period])} {period === "yearly" ? "a year" : "for 6 months"}
              </p>
            )}
          </section>
        ))}
      </div>
      <CreditRates />
    </div>
  )
}
