"use client"

import Link from "next/link"
import { parseAsString, useQueryState } from "nuqs"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { FilterSelect } from "@/components/shared/filters"
import { StatusBadge } from "@/components/shared/status-badge"

import { useConnections } from "../client/use-integrations"
import { IntegrationIcon } from "../components/integration-icon"
import { integrationApps, integrationCategories } from "../schema"

export function IntegrationsPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [category, setCategory] = useQueryState("category", parseAsString.withDefault("All"))
  const { data: connections, error } = useConnections(propertyId)

  if (error) return <p className="m-auto text-sm text-muted-foreground">{error.message}</p>
  if (!connections) return <PageSkeleton variant="cards" />

  return (
    <Page>
      <PageHeader
        title="Integrations"
        description="Connect the tools your property already uses. Messenger can be connected now."
      />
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
              {integrationApps
                .filter((item) => item.category === name)
                .map((item) => {
                  const connected = connections.some((row) => row.provider === item.id && row.connected)
                  return (
                    <div key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                      <IntegrationIcon integration={item} />
                      <div className="min-w-48 flex-1">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                      <StatusBadge
                        status={!item.available ? "Coming soon" : connected ? "Connected" : "Not connected"}
                      />
                      {item.available && (
                        <Link
                          href={`${base}/integrations/${item.id}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          {connected ? "Manage" : "Set up"}
                        </Link>
                      )}
                    </div>
                  )
                })}
            </Card>
          </section>
        ))}
    </Page>
  )
}
