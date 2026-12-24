"use client"

import { CheckIcon } from "lucide-react"
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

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
import { TableEmpty } from "@/components/shared/table-empty"
import { TwoLine } from "@/components/shared/two-line"

import { useIssues, useResolveIssue } from "../client/use-maintenance"
import { ReportIssueDialog } from "../components/report-issue-dialog"

const params = {
  tab: parseAsStringLiteral(["open", "resolved"]).withDefault("open"),
  issue: parseAsString,
}

export function MaintenancePage() {
  const [{ tab, issue: issueId }, setParams] = useQueryStates(params)
  const { data: issues } = useIssues()
  const resolveIssue = useResolveIssue()

  if (!issues) return <PageSkeleton />

  const open = issues.filter((issue) => issue.status !== "Resolved")
  const resolved = issues.filter((issue) => issue.status === "Resolved")
  const rows = tab === "open" ? open : resolved
  const selected = rows.find((issue) => issue.id === issueId) ?? rows[0]

  return (
    <Page>
      <PageHeader title="Maintenance" description={`${open.length} open issues.`}>
        <ReportIssueDialog />
      </PageHeader>
      <Tabs value={tab} onValueChange={(value) => setParams({ tab: value, issue: null })} className="border-b pb-1">
        <TabsList variant="line">
          <TabsTrigger value="open">Open {open.length}</TabsTrigger>
          <TabsTrigger value="resolved">Resolved {resolved.length}</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="py-0">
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
                      <TwoLine title={issue.title} description={`${issue.id}, ${issue.reported}`} />
                    </button>
                  </TableCell>
                  <TableCell>{issue.place}</TableCell>
                  <TableCell>
                    <StatusBadge status={issue.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={issue.status} />
                  </TableCell>
                  <TableCell>{issue.assignee ?? "Not assigned"}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableEmpty columns={5} title="Nothing here" />}
            </TableBody>
          </Table>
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
                  ["Assigned to", selected.assignee ?? "Not assigned"],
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
