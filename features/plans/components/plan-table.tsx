"use client"

import { useState } from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatNpr, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

import { PLANS } from "../api/plans"
import type { Plan } from "../schema"

export function PlanTable({ renderAction }: { renderAction: (plan: Plan) => React.ReactNode }) {
  const [period, setPeriod] = useState("monthly")
  const yearly = period === "yearly"

  return (
    <div>
      <Tabs value={period} onValueChange={setPeriod}>
        <TabsList aria-label="Billing period">
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly, 2 months free</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="mt-5 grid overflow-hidden rounded-xl border bg-card lg:grid-cols-3">
        {PLANS.map((plan) => (
          <section
            key={plan.id}
            aria-label={plan.name}
            className={cn(
              "flex flex-col p-6 not-last:border-b lg:p-7 lg:not-last:border-r lg:not-last:border-b-0",
              plan.recommended && "bg-accent"
            )}
          >
            <div className="flex h-7 items-center justify-between">
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              {plan.recommended && <Badge>Recommended</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
            <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
              {formatNpr(yearly ? plan.yearly : plan.monthly)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {yearly ? "a year, plus VAT" : "a month, plus VAT"}
            </p>
            <div className="mt-6">{renderAction(plan)}</div>
            <div className="mt-6 rounded-lg bg-foreground/5 px-4 py-3 text-sm lg:min-h-21">
              <p className="font-medium">
                {plan.properties === 1 ? "1 property" : `${plan.properties} properties`}, {plural(plan.rooms, "room")}
              </p>
              <p className="mt-0.5 text-muted-foreground tabular-nums">
                {plan.extraProperty
                  ? `Extra property ${formatNpr(plan.extraProperty)} a month, with ${plan.extraRooms} more rooms`
                  : "Move to Growth to add a second property"}
              </p>
            </div>
            <ul className="mt-6 flex flex-col gap-2.5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
