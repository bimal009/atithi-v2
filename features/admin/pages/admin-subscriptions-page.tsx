"use client"

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SUBSCRIPTION_STATUS, subscriptionLabels } from "@/features/plans/schema"

import { useAdminSubscriptions } from "../client/use-admin"
import { SubscriptionsTable } from "../components/subscriptions-table"

export function AdminSubscriptionsPage() {
  const [{ q, status, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    status: parseAsStringLiteral(SUBSCRIPTION_STATUS.options),
    page: parseAsInteger.withDefault(1),
  })
  const { data: payments } = useAdminSubscriptions({ q, page: String(page), ...(status && { status }) })

  if (!payments) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Subscriptions" description="Payments sent by hotels. Check the reference before you approve." />
      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          value={status ?? "all"}
          onValueChange={(value) =>
            setParams({ status: SUBSCRIPTION_STATUS.options.find((item) => item === value) ?? null, page: 1 })
          }
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {SUBSCRIPTION_STATUS.options.map((item) => (
              <TabsTrigger key={item} value={item}>
                {subscriptionLabels[item]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <SearchInput placeholder="Hotel or reference" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      </div>
      <SubscriptionsTable payments={payments} page={page} onPageChange={(value) => setParams({ page: value })} />
    </Page>
  )
}
