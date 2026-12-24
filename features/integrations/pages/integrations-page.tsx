"use client"

import Link from "next/link"
import { parseAsString, useQueryState } from "nuqs"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { FilterSelect } from "@/components/shared/filters"
import { SimulatedBadge, StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useIntegrations } from "../client/use-integrations"
import { IntegrationIcon } from "../components/integration-icon"
import { IntegrationTabs } from "../components/integration-tabs"
import { integrationCategories } from "../schema"

export function IntegrationsPage() {
  const { base } = usePropertyPath()
  const [category, setCategory] = useQueryState("category", parseAsString.withDefault("All"))
  const { data: integrations } = useIntegrations()

  if (!integrations) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Integrations"
        description="Connect the tools your property already uses. Everything here runs in preview mode for now."
      />
      <IntegrationTabs />
      <div>
        <FilterSelect
          label="Category"
          value={category}
          onChange={(value) => setCategory(value)}
          options={["All", ...integrationCategories]}
        />
      </div>
      {integrationCategories
        .filter((name) => category === "All" || name === category)
        .map((name) => (
          <section key={name}>
            <h2 className="mb-2.5 font-semibold">{name}</h2>
            <Card className="gap-0 divide-y py-0">
              {integrations
                .filter((item) => item.category === name)
                .map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                    <IntegrationIcon integration={item} />
                    <div className="min-w-48 flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    {item.simulated && item.status !== "Not connected" && <SimulatedBadge />}
                    <StatusBadge status={item.status} />
                    <Link
                      href={`${base}/integrations/${item.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      {item.status === "Not connected" ? "Set up" : "Manage"}
                    </Link>
                  </div>
                ))}
            </Card>
          </section>
        ))}
    </Page>
  )
}
