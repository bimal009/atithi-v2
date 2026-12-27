"use client"

import { Trash2Icon } from "lucide-react"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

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
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { Can } from "@/features/member/components/can"

import { useDeleteQuickReply, useQuickReplies } from "../client/use-inbox"
import { AddQuickReplyDialog } from "../components/add-quick-reply-dialog"
import { InboxTabs } from "../components/inbox-tabs"

export function QuickRepliesPage({ propertyId }: { propertyId: string }) {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: replies } = useQuickReplies(propertyId, { q, page: String(page) })
  const deleteReply = useDeleteQuickReply()

  if (!replies) return <PageSkeleton />

  return (
    <Page>
      <PageHeader
        title="Quick replies"
        description="Short answers to common questions. Pick one from the reply box."
      >
        <Can part="replies">
          <AddQuickReplyDialog propertyId={propertyId} />
        </Can>
      </PageHeader>
      <InboxTabs propertyId={propertyId} />
      <SearchInput placeholder="Search replies" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Shortcut</TableHead>
              <TableHead>Reply</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {replies.items.map((reply) => (
              <TableRow key={reply.shortcut}>
                <TableCell>
                  <Badge variant="accent" className="font-mono">
                    {reply.shortcut}
                  </Badge>
                </TableCell>
                <TableCell className="min-w-72 whitespace-normal">{reply.text}</TableCell>
                <TableCell className="text-right">
                  <Can part="replies">
                    <ConfirmDialog
                      title={`Delete ${reply.shortcut}?`}
                      description="Your team can no longer pick it in a chat."
                      confirm="Delete reply"
                      onConfirm={() => deleteReply.mutate(reply.id)}
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${reply.shortcut}`}
                      disabled={deleteReply.isPending}
                    >
                      <Trash2Icon />
                    </ConfirmDialog>
                  </Can>
                </TableCell>
              </TableRow>
            ))}
            {replies.items.length === 0 && <TableEmpty columns={3} title={q ? "No replies match" : "No quick replies yet"} />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={replies.total} noun="replies" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}
