"use client"

import { notFound, useParams } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useAutomation } from "../client/use-automation"
import { AutomationForm } from "../components/automation-form"

export function EditAutomationPage() {
  const { base } = usePropertyPath()
  const { automationId } = useParams<{ automationId: string }>()
  const { data: automation } = useAutomation(automationId)

  if (automation === undefined) return <PageSkeleton />
  if (automation === null) notFound()

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/automation/${automation.id}`, label: automation.name }}
        title="Edit steps"
      />
      <AutomationForm automation={automation} />
    </Page>
  )
}
