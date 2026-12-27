"use client"

import { Button } from "@/components/ui/button"
import { Page, PageHeader } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { PlanTable } from "@/features/plans/components/plan-table"
import { CONTACT } from "@/lib/constants"

export function BillingPage() {
  return (
    <Page>
      <PageHeader
        title="Subscription and billing"
        description="One subscription covers every property in your organization."
      />
      <SectionCard title="No subscription yet" description="Online payment is not available. Message us to choose a plan.">
        <Button nativeButton={false} render={<a href={CONTACT.whatsapp} />}>
          Message us on WhatsApp
        </Button>
      </SectionCard>
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Plans</h2>
        <PlanTable renderAction={() => null} />
      </section>
    </Page>
  )
}
