"use client"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SimulatedBadge } from "@/components/shared/status-badge"

import { useAssistant } from "../client/use-assistant"
import { AssistantForm } from "../components/assistant-form"
import { useMembers } from "@/features/member/client/use-member"

export function AssistantPage({ propertyId }: { propertyId: string }) {
  const { data: assistant } = useAssistant(propertyId)
  


  if (!assistant) return <PageSkeleton variant="form" />

  return (
    <Page className="mx-auto max-w-6xl">
      <PageHeader
        title={
          <>
            Booking assistant
            <SimulatedBadge />
          </>
        }
        description="Answers simple questions in chat, checks free rooms, and hands over to your team when unsure."
      />
      <AssistantForm key={propertyId} propertyId={propertyId} assistant={assistant} />
    </Page>
  )
}
