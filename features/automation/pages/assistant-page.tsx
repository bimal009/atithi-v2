"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SimulatedBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useAssistant } from "../client/use-automation"
import { AssistantForm } from "../components/assistant-form"

export function AssistantPage() {
  const { base } = usePropertyPath()
  const { data: assistant } = useAssistant()

  if (!assistant) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/automation`, label: "Automation" }}
        title={
          <>
            Booking assistant
            <SimulatedBadge />
          </>
        }
        description="Answers simple questions in chat, checks free rooms, and hands over to your team when unsure."
      />
      <AssistantForm assistant={assistant} />
    </Page>
  )
}
