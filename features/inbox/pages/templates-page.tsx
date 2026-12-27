"use client"

import { PlusIcon } from "lucide-react"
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
import { SectionCard } from "@/components/shared/section-card"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { formatDate } from "@/lib/format"

import { useTemplates } from "../client/use-inbox"
import { InboxTabs } from "../components/inbox-tabs"
import { TemplateForm } from "../components/template-form"

export function TemplatesPage({ propertyId }: { propertyId: string }) {
  const [{ template: templateId, page }, setParams] = useQueryStates({
    template: parseAsString,
    page: parseAsInteger.withDefault(1),
  })
  const { data: templates } = useTemplates(propertyId, page)

  if (!templates) return <PageSkeleton />

  const selected =
    templateId === "new"
      ? undefined
      : (templates.items.find((template) => template.id === templateId) ?? templates.items[0])

  return (
    <Page>
      <PageHeader
        title="Message templates"
        description="Longer messages your team can reuse."
      >
        <Button onClick={() => setParams({ template: "new" })}>
          <PlusIcon />
          New template
        </Button>
      </PageHeader>
      <InboxTabs propertyId={propertyId} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template</TableHead>
                <TableHead>Updated</TableHead>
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
                  <TableCell className="tabular-nums">
                    {formatDate(template.updatedAt, "d MMM yyyy")}
                  </TableCell>
                </TableRow>
              ))}
              {templates.items.length === 0 && <TableEmpty columns={2} title="No templates yet" />}
            </TableBody>
          </Table>
          <TablePagination page={page} total={templates.total} noun="templates" onPageChange={(value) => setParams({ page: value, template: null })} />
        </Card>
        <SectionCard title={selected ? "Edit template" : "New template"}>
          <TemplateForm
            key={selected?.id ?? "new"}
            propertyId={propertyId}
            template={selected}
            onCreated={(id) => setParams({ template: id })}
          />
        </SectionCard>
      </div>
    </Page>
  )
}
