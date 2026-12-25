"use client"

import { parseAsString, useQueryState } from "nuqs"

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
import { formatDate } from "@/lib/format"

import { useTemplates } from "../client/use-inbox"
import { InboxTabs } from "../components/inbox-tabs"
import { TemplateForm } from "../components/template-form"

export function TemplatesPage({ propertyId }: { propertyId: string }) {
  const [templateId, setTemplateId] = useQueryState(
    "template",
    parseAsString.withDefault("arrival-details")
  )
  const { data: templates } = useTemplates()

  if (!templates) return <PageSkeleton />

  const selected = templates.find((template) => template.id === templateId) ?? templates[0]

  return (
    <Page>
      <PageHeader
        title="Message templates"
        description="Longer messages with guest details filled in. Used by staff and by automation."
      />
      <InboxTabs propertyId={propertyId} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template</TableHead>
                <TableHead>Channels</TableHead>
                <TableHead className="text-right">Used</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((template) => (
                <TableRow
                  key={template.id}
                  data-state={template.id === selected.id ? "selected" : undefined}
                >
                  <TableCell>
                    <button
                      type="button"
                      className="font-medium hover:underline"
                      onClick={() => setTemplateId(template.id)}
                    >
                      {template.name}
                    </button>
                  </TableCell>
                  <TableCell>{template.channels}</TableCell>
                  <TableCell className="text-right tabular-nums">{template.used}</TableCell>
                  <TableCell className="tabular-nums">
                    {formatDate(template.updated, "d MMM yyyy")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <SectionCard title="Edit template">
          <TemplateForm key={selected.id} template={selected} />
        </SectionCard>
      </div>
    </Page>
  )
}
