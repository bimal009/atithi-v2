"use client"

import { notFound } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useAutomation } from "../client/use-automation"
import { AutomationForm } from "../components/automation-form"

export function EditAutomationPage({ propertyId, automationId }: { propertyId: string; automationId: string }) {
  const base = `/properties/${propertyId}`
  const { data: automation } = useAutomation(automationId)

  if (automation === undefined) return <PageSkeleton />
  if (automation === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/automation/${automation.id}`, label: automation.name }}
        title="Edit steps"
      />
      <AutomationForm propertyId={propertyId} automation={automation} />
    </Page>
  )
}
