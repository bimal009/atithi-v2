"use client"

import { PlusIcon, Trash2Icon } from "lucide-react"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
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
import { SectionCard } from "@/components/shared/section-card"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate } from "@/lib/format"

import { useDeleteKnowledge, useKnowledge } from "../client/use-knowledge"
import { AssistantTabs } from "../components/assistant-tabs"
import { KnowledgeForm } from "../components/knowledge-form"

export function KnowledgePage({ propertyId }: { propertyId: string }) {
  const [{ entry: entryId, q, page }, setParams] = useQueryStates({
    entry: parseAsString,
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: knowledge } = useKnowledge(propertyId, { q, page: String(page) })
  const deleteKnowledge = useDeleteKnowledge()

  if (!knowledge) return <PageSkeleton />

  const selected = knowledge.items.find((item) => item.id === entryId)

  return (
    <Page>
      <PageHeader
        title="Knowledge"
        description="What the assistant reads before it answers: directions, food, transport, activities and common questions."
      >
        <Button onClick={() => setParams({ entry: null })}>
          <PlusIcon />
          New entry
        </Button>
      </PageHeader>
      <AssistantTabs propertyId={propertyId} />
      <SearchInput placeholder="Search entries" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_480px]">
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entry</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {knowledge.items.map((item) => (
                <TableRow key={item.id} data-state={item.id === selected?.id ? "selected" : undefined}>
                  <TableCell>
                    <button
                      type="button"
                      className="font-medium hover:underline"
                      onClick={() => setParams({ entry: item.id })}
                    >
                      {item.title}
                    </button>
                  </TableCell>
                  <TableCell className="tabular-nums">{formatDate(item.updatedAt, "d MMM yyyy")}</TableCell>
                  <TableCell className="text-right">
                    <ConfirmDialog
                      title={`Delete ${item.title}?`}
                      description="The assistant stops using it at once."
                      confirm="Delete entry"
                      onConfirm={() => deleteKnowledge.mutate(item.id)}
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${item.title}`}
                      disabled={deleteKnowledge.isPending}
                    >
                      <Trash2Icon />
                    </ConfirmDialog>
                  </TableCell>
                </TableRow>
              ))}
              {knowledge.items.length === 0 && (
                <TableEmpty
                  columns={3}
                  title={q ? "No entry matches" : "Nothing written yet"}
                  onClear={q ? () => setParams({ q: "", page: 1 }) : undefined}
                />
              )}
            </TableBody>
          </Table>
          <TablePagination page={page} total={knowledge.total} noun="entries" onPageChange={(value) => setParams({ page: value })} />
        </Card>
        <SectionCard title={selected ? "Edit entry" : "New entry"}>
          <KnowledgeForm
            key={selected?.id ?? "new"}
            propertyId={propertyId}
            entry={selected}
            onSaved={(id) => setParams({ entry: id })}
          />
        </SectionCard>
      </div>
    </Page>
  )
}
