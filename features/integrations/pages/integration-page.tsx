"use client"

import { notFound, useParams } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SimulatedNote } from "@/components/shared/simulated-note"
import { StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useIntegration } from "../client/use-integrations"
import { EmailForm } from "../components/email-form"
import { IntegrationIcon } from "../components/integration-icon"
import { MessagingForm } from "../components/messaging-form"

export function IntegrationPage() {
  const { base } = usePropertyPath()
  const { integrationId } = useParams<{ integrationId: string }>()
  const { data: integration } = useIntegration(integrationId)

  if (integration === undefined) return <PageSkeleton />
  if (integration === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/integrations`, label: "Integrations" }}
        title={
          <>
            <IntegrationIcon integration={integration} />
            {integration.name}
            <StatusBadge status={integration.status} />
          </>
        }
        description={`${integration.description}.`}
      />
      {integration.simulated && <SimulatedNote name={integration.name} />}
      {integration.kind === "messaging" && (
        <MessagingForm id={integration.id} settings={integration.settings} />
      )}
      {integration.kind === "email" && (
        <EmailForm id={integration.id} settings={integration.settings} />
      )}
    </Page>
  )
}
