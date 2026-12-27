"use client"

import { CheckIcon } from "lucide-react"
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DescriptionList } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { formatDate, plural } from "@/lib/format"

import { useIssues, useResolveIssue } from "../client/use-maintenance"
import { ReportIssueDialog } from "../components/report-issue-dialog"

const params = {
  tab: parseAsStringLiteral(["open", "resolved"]).withDefault("open"),
  issue: parseAsString,
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
}

export function MaintenancePage({ propertyId }: { propertyId: string }) {
  const [{ tab, issue: issueId, q, page }, setParams] = useQueryStates(params)
  const { data } = useIssues(propertyId, { tab, q, page: String(page) })
  const resolveIssue = useResolveIssue()

  if (!data) return <PageSkeleton />

  const rows = data.items
  const selected = rows.find((issue) => issue.id === issueId) ?? rows[0]

  return (
    <Page>
      <PageHeader title="Maintenance" description={`${plural(data.counts.open, "open issue")}.`}>
        <ReportIssueDialog propertyId={propertyId} />
      </PageHeader>
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value, issue: null, page: 1 })}>
        <TabsList variant="line">
          <TabsTrigger value="open">Open {data.counts.open}</TabsTrigger>
          <TabsTrigger value="resolved">Resolved {data.counts.resolved}</TabsTrigger>
        </TabsList>
      </Tabs>
      <SearchInput placeholder="Issue, room or ID" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Issue</TableHead>
                <TableHead>Where</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned to</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((issue) => (
                <TableRow key={issue.id} data-state={issue.id === selected?.id ? "selected" : undefined}>
                  <TableCell>
                    <button type="button" className="text-left" onClick={() => setParams({ issue: issue.id })}>
                      <TwoLine title={issue.title} description={`${issue.id}, ${formatDate(issue.createdAt, "d MMM, HH:mm")}`} />
                    </button>
                  </TableCell>
                  <TableCell>{issue.place}</TableCell>
                  <TableCell>
                    <StatusBadge status={issue.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={issue.status} />
                  </TableCell>
                  <TableCell>{issue.assignee || "Not assigned"}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableEmpty columns={5} title="Nothing here" />}
            </TableBody>
          </Table>
          <TablePagination page={page} total={data.total} noun="issues" onPageChange={(value) => setParams({ page: value, issue: null })} />
        </Card>
        {selected && (
          <SectionCard
            title={selected.title}
            description={`${selected.place}, ${selected.id}`}
            action={<StatusBadge status={selected.priority} />}
          >
            <div className="flex flex-col gap-4">
              <p>{selected.description}</p>
              <DescriptionList
                className="grid-cols-2"
                items={[
                  ["Reported by", selected.reportedBy],
                  ["Assigned to", selected.assignee || "Not assigned"],
                ]}
              />
              {selected.status !== "Resolved" && (
                <Button
                  disabled={resolveIssue.isPending}
                  onClick={() => resolveIssue.mutate(selected.id)}
                >
                  <CheckIcon />
                  Mark resolved
                </Button>
              )}
            </div>
          </SectionCard>
        )}
      </div>
    </Page>
  )
}
