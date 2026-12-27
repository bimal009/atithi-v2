"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useAssistant } from "../client/use-assistant"
import { AssistantForm } from "../components/assistant-form"
import { AssistantTabs } from "../components/assistant-tabs"

export function AssistantPage({ propertyId }: { propertyId: string }) {
  const { data: assistant } = useAssistant(propertyId)

  if (!assistant) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        title="Booking assistant"
        description="Answers simple questions in chat, checks free rooms, and hands over to your team when unsure."
      />
      <AssistantTabs propertyId={propertyId} />
      <AssistantForm key={propertyId} propertyId={propertyId} assistant={assistant} />
    </Page>
  )
}
