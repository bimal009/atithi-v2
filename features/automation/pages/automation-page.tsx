"use client"

import Link from "next/link"
import { notFound, useParams } from "next/navigation"
import { PauseIcon, PencilIcon, PlayIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { ColumnChart } from "@/components/shared/charts"
import { DescriptionList } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useAutomation, useSetAutomationStatus } from "../client/use-automation"

export function AutomationPage() {
  const { base } = usePropertyPath()
  const { automationId } = useParams<{ automationId: string }>()
  const { data: automation } = useAutomation(automationId)
  const setStatus = useSetAutomationStatus(automationId)

  if (automation === undefined) return <PageSkeleton />
  if (automation === null) notFound()

  const isActive = automation.status === "Active"

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/automation`, label: "Automation" }}
        title={
          <>
            {automation.name}
            <StatusBadge status={automation.status} />
          </>
        }
        description={`Starts when: ${automation.trigger.toLowerCase()}.`}
      >
        <Button
          variant="outline"
          disabled={setStatus.isPending}
          onClick={() => setStatus.mutate(isActive ? "Paused" : "Active")}
        >
          {isActive ? <PauseIcon /> : <PlayIcon />}
          {isActive ? "Pause" : "Turn on"}
        </Button>
        <Link href={`${base}/automation/${automation.id}/edit`} className={buttonVariants()}>
          <PencilIcon />
          Edit steps
        </Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard title="Messages per day" description="1 to 23 December">
            <ColumnChart
              className="h-52"
              data={automation.daily}
              config={{ messages: { label: "Messages", color: "var(--chart-1)" } }}
            />
          </SectionCard>
          <SectionCard title="Recent runs" flush>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Booking</TableHead>
                  <TableHead>Sent</TableHead>
                  <TableHead>By</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {automation.recent.map((run) => (
                  <TableRow key={run.reservationId}>
                    <TableCell className="font-medium">{run.guest}</TableCell>
                    <TableCell>
                      <Link href={`${base}/reservations/${run.reservationId}`} className="font-medium text-primary hover:underline">
                        {run.reservationId}
                      </Link>
                    </TableCell>
                    <TableCell>{run.sent}</TableCell>
                    <TableCell>{run.by}</TableCell>
                    <TableCell>
                      <StatusBadge status={run.result} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </div>
        <SectionCard title="Summary">
          <DescriptionList
            items={[
              ["Runs this month", automation.runs],
              ["Result", automation.result],
              ["Sends by", automation.sendBy],
              ["If not delivered", automation.fallback],
            ]}
          />
        </SectionCard>
      </div>
    </Page>
  )
}
