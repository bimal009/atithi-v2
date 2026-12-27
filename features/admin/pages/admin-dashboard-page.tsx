"use client"

import { useState } from "react"
import { BanknoteIcon, Building2Icon, ClockIcon, CreditCardIcon, LandmarkIcon, UsersIcon } from "lucide-react"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { StatsCard } from "@/components/shared/stats"
import { formatNpr } from "@/lib/format"

import { useAdminStats, useAdminSubscriptions } from "../client/use-admin"
import { SubscriptionsTable } from "../components/subscriptions-table"

export function AdminDashboardPage() {
  const [page, setPage] = useState(1)
  const { data: stats } = useAdminStats()
  const { data: pending } = useAdminSubscriptions({ status: "pending", page: String(page) })

  if (!stats || !pending) return <PageSkeleton variant="dashboard" />

  return (
    <Page>
      <PageHeader title="Admin" description="Every hotel on Hi Atithi." />
      <StatsCard
        items={[
          { icon: ClockIcon, label: "Payments to check", value: stats.pending },
          { icon: CreditCardIcon, label: "Paying hotels", value: stats.paying, note: `of ${stats.hotels}` },
          { icon: BanknoteIcon, label: "Received, with VAT", value: formatNpr(stats.revenue) },
          { icon: LandmarkIcon, label: "Hotels", value: stats.hotels },
          { icon: Building2Icon, label: "Properties", value: stats.properties },
          { icon: UsersIcon, label: "Users", value: stats.users },
        ]}
      />
      <section className="mt-3">
        <h2 className="mb-4 text-lg font-semibold">Payments to check</h2>
        <SubscriptionsTable payments={pending} page={page} onPageChange={setPage} />
      </section>
    </Page>
  )
}
