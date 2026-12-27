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
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate } from "@/lib/format"
import { Can } from "@/features/member/components/can"

import { useDeleteTemplate, useTemplates } from "../client/use-inbox"
import { InboxTabs } from "../components/inbox-tabs"
import { TemplateForm } from "../components/template-form"
import { templateStatusLabels } from "../schema"

export function TemplatesPage({ propertyId }: { propertyId: string }) {
  const [{ template: templateId, q, page }, setParams] = useQueryStates({
    template: parseAsString,
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: templates } = useTemplates(propertyId, { q, page: String(page) })
  const deleteTemplate = useDeleteTemplate()

  if (!templates) return <PageSkeleton />

  const selected =
    templateId === "new"
      ? undefined
      : (templates.items.find((template) => template.id === templateId) ?? templates.items[0])

  return (
    <Page>
      <PageHeader
        title="Message templates"
        description="Longer messages your team can send from a chat. WhatsApp needs an approved one when the guest has not written for 24 hours."
      >
        <Can part="replies">
          <Button onClick={() => setParams({ template: "new" })}>
            <PlusIcon />
            New template
          </Button>
        </Can>
      </PageHeader>
      <InboxTabs propertyId={propertyId} />
      <SearchInput placeholder="Search templates" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.items.map((template) => (
                <TableRow
                  key={template.id}
                  data-state={template.id === selected?.id ? "selected" : undefined}
                >
                  <TableCell>
                    <button
                      type="button"
                      className="font-medium hover:underline"
                      onClick={() => setParams({ template: template.id })}
                    >
                      {template.name}
                    </button>
                  </TableCell>
                  <TableCell>
                    {template.whatsappStatus ? (
                      <StatusBadge status={templateStatusLabels[template.whatsappStatus]} />
                    ) : (
                      <span className="text-muted-foreground">Not sent</span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(template.updatedAt, "d MMM yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Can part="replies">
                      <ConfirmDialog
                        title={`Delete ${template.name}?`}
                        description="It is also removed from WhatsApp."
                        confirm="Delete template"
                        onConfirm={() => deleteTemplate.mutate(template.id)}
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${template.name}`}
                        disabled={deleteTemplate.isPending}
                      >
                        <Trash2Icon />
                      </ConfirmDialog>
                    </Can>
                  </TableCell>
                </TableRow>
              ))}
              {templates.items.length === 0 && <TableEmpty columns={4} title={q ? "No templates match" : "No templates yet"} />}
            </TableBody>
          </Table>
          <TablePagination page={page} total={templates.total} noun="templates" onPageChange={(value) => setParams({ page: value, template: null })} />
        </Card>
        <Can part="replies">
          <SectionCard title={selected ? "Edit template" : "New template"}>
            <TemplateForm
              key={selected?.id ?? "new"}
              propertyId={propertyId}
              template={selected}
              onCreated={(id) => setParams({ template: id })}
            />
          </SectionCard>
        </Can>
      </div>
    </Page>
  )
}
