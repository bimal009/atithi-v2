"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { PlanTable } from "@/features/plans/components/plan-table"

export function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:py-24">
        <h2 className="text-center text-4xl font-bold tracking-tight text-balance md:text-5xl">
          Plans that grow <span className="text-muted-foreground">with your hotel</span>
        </h2>
        <p className="mx-auto mt-4 mb-10 max-w-xl text-center text-balance text-muted-foreground">
          We set up a free trial for each new hotel. There is no setup fee, and you keep all of your booking money.
        </p>
        <PlanTable
          renderAction={(plan) => (
            <Link data-ph-capture-attribute-button="start_trial_pricing"
              href="/register"
              className={buttonVariants({
                size: "lg",
                variant: plan.recommended ? "default" : "outline",
                className: "w-full",
              })}
            >
              Get started
            </Link>
          )}
        />
      </div>
    </section>
  )
}
