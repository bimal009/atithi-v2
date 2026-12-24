"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { PlanTable } from "@/features/plans/components/plan-table"

export function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:py-24">
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Pay for the hotels you run</h2>
        <p className="mt-4 mb-8 max-w-xl text-muted-foreground">
          Every plan starts with a 14 day free trial. There is no setup fee, and you keep all of your booking money.
        </p>
        <PlanTable
          renderAction={(plan) => (
            <Link
              href="/register"
              className={buttonVariants({
                size: "lg",
                variant: plan.recommended ? "default" : "outline",
                className: "w-full",
              })}
            >
              Start free trial
            </Link>
          )}
        />
      </div>
    </section>
  )
}
