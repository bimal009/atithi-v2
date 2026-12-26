"use client"

import { notFound } from "next/navigation"

import { Page, PageHeader } from "@/components/layout/page"
import { StatusBadge } from "@/components/shared/status-badge"

import { useConnections } from "../client/use-integrations"
import { IntegrationIcon } from "../components/integration-icon"
import { MessengerPanel } from "../components/messenger-panel"
import { integrationApps } from "../schema"

export function IntegrationPage({ propertyId, integrationId }: { propertyId: string; integrationId: string }) {
  const { data: connections = [] } = useConnections(propertyId)
  const app = integrationApps.find((item) => item.id === integrationId)

  // Only Messenger can be set up so far.
  if (!app?.available) notFound()

  const connected = connections.some((row) => row.provider === app.id && row.connected)

  return (
    <Page>
      <PageHeader
        back={{ href: `/properties/${propertyId}/integrations`, label: "Integrations" }}
        title={
          <>
            <IntegrationIcon integration={app} />
            {app.name}
            <StatusBadge status={connected ? "Connected" : "Not connected"} />
          </>
        }
        description={`${app.description}.`}
      />
      <MessengerPanel propertyId={propertyId} />
    </Page>
  )
}
