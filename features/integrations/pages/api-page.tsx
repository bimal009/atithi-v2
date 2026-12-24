"use client"

import { TrashIcon } from "lucide-react"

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
import { ConfirmButton } from "@/components/shared/confirm-button"
import { SectionCard } from "@/components/shared/section-card"
import { TableEmpty } from "@/components/shared/table-empty"

import { useApiKeys, useDeleteApiKey } from "../client/use-integrations"
import { CreateKeyDialog } from "../components/create-key-dialog"
import { IntegrationTabs } from "../components/integration-tabs"

const example = `curl https://api.hiatithi.com/v1/reservations \\
  -H "Authorization: Bearer ha_test_..." \\
  -d property=himalayan-retreat \\
  -d check_in=2026-12-23`

export function ApiPage() {
  const { data: keys } = useApiKeys()
  const deleteKey = useDeleteApiKey()

  if (!keys) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Developer API"
        description="Build your own tools on top of your bookings. The keys below are samples."
      >
        <CreateKeyDialog />
      </PageHeader>
      <IntegrationTabs />
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Key</TableHead>
              <TableHead>Access</TableHead>
              <TableHead>Last used</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {keys.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell className="font-mono text-xs">{item.key}</TableCell>
                <TableCell>{item.access}</TableCell>
                <TableCell>{item.lastUsed}</TableCell>
                <TableCell className="text-right">
                  <ConfirmButton
                    title={`Delete ${item.name}?`}
                    description="Anything using this key stops working at once."
                    confirm="Delete key"
                    onConfirm={() => deleteKey.mutate(item.id)}
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${item.name}`}
                    disabled={deleteKey.isPending}
                  >
                    <TrashIcon />
                  </ConfirmButton>
                </TableCell>
              </TableRow>
            ))}
            {keys.length === 0 && <TableEmpty columns={5} title="No keys yet" />}
          </TableBody>
        </Table>
      </Card>
      <SectionCard title="Example request">
        <CodeBlock>
          <CodeBlockContent>{example}</CodeBlockContent>
          <CodeBlockActions>
            <CodeBlockCopyButton value={example} />
          </CodeBlockActions>
        </CodeBlock>
      </SectionCard>
    </Page>
  )
}
