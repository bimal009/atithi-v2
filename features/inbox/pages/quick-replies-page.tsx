"use client"

import { parseAsString, useQueryState } from "nuqs"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"

import { useQuickReplies } from "../client/use-inbox"
import { AddQuickReplyDialog } from "../components/add-quick-reply-dialog"
import { InboxTabs } from "../components/inbox-tabs"

export function QuickRepliesPage({ propertyId }: { propertyId: string }) {
  const [q, setQ] = useQueryState("q", parseAsString.withDefault(""))
  const { data: replies } = useQuickReplies()

  if (!replies) return <PageSkeleton />

  const matches = replies.filter((reply) =>
    `${reply.shortcut} ${reply.text}`.toLowerCase().includes(q.toLowerCase())
  )

  return (
    <Page>
      <PageHeader
        title="Quick replies"
        description="Short answers to common questions. Pick one from the reply box."
      >
        <AddQuickReplyDialog />
      </PageHeader>
      <InboxTabs propertyId={propertyId} />
      <SearchInput placeholder="Search replies" value={q} onChange={(value) => setQ(value)} />
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Shortcut</TableHead>
              <TableHead>Reply</TableHead>
              <TableHead className="text-right">Used this month</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {matches.map((reply) => (
              <TableRow key={reply.shortcut}>
                <TableCell>
                  <Badge variant="accent" className="font-mono">
                    {reply.shortcut}
                  </Badge>
                </TableCell>
                <TableCell className="min-w-72 whitespace-normal">{reply.text}</TableCell>
                <TableCell className="text-right tabular-nums">{reply.used}</TableCell>
              </TableRow>
            ))}
            {matches.length === 0 && <TableEmpty columns={3} title="No replies match" />}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
