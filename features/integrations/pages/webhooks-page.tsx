"use client"

import { Card } from "@/components/ui/card"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@/components/ui/code-block"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"

import { useWebhooks } from "../client/use-integrations"
import { AddWebhookDialog } from "../components/add-webhook-dialog"
import { IntegrationTabs } from "../components/integration-tabs"

const payload = `{
  "event": "reservation.checked_in",
  "sent_at": "2026-12-22T14:40:12+05:45",
  "data": {
    "id": "HA-24817",
    "guest": "Anita Gurung",
    "room": "206",
    "check_out": "2026-12-25"
  }
}`

export function WebhooksPage({ propertyId }: { propertyId: string }) {
  const { data: webhooks } = useWebhooks()

  if (!webhooks) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Webhooks"
        description="We call your address when something happens, so you do not need to keep checking."
      >
        <AddWebhookDialog />
      </PageHeader>
      <IntegrationTabs propertyId={propertyId} />
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Endpoint</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Last 24 hours</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {webhooks.map((webhook) => (
              <TableRow key={webhook.id}>
                <TableCell className="font-mono text-xs">{webhook.url}</TableCell>
                <TableCell className="font-mono text-xs">{webhook.event}</TableCell>
                <TableCell>{webhook.recent}</TableCell>
                <TableCell>
                  <StatusBadge status={webhook.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <SectionCard title="Example payload">
        <CodeBlock>
          <CodeBlockContent>{payload}</CodeBlockContent>
          <CodeBlockActions>
            <CodeBlockCopyButton value={payload} />
          </CodeBlockActions>
        </CodeBlock>
      </SectionCard>
    </Page>
  )
}
