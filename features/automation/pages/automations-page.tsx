"use client"

import Link from "next/link"
import { BotIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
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
import { StatusBadge } from "@/components/shared/status-badge"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useAutomations } from "../client/use-automation"

export function AutomationsPage() {
  const { base } = usePropertyPath()
  const { data: automations } = useAutomations()

  if (!automations) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Automation" description="Messages and tasks that run on their own.">
        <Link
          href={`${base}/automation/assistant`}
          className={buttonVariants({ variant: "outline" })}
        >
          <BotIcon />
          Booking assistant
        </Link>
      </PageHeader>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Automation</TableHead>
              <TableHead>Starts when</TableHead>
              <TableHead>Sends by</TableHead>
              <TableHead className="text-right">Runs this month</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {automations.map((automation) => (
              <TableRow key={automation.id}>
                <TableCell>
                  <Link href={`${base}/automation/${automation.id}`} className="font-medium hover:underline">
                    {automation.name}
                  </Link>
                </TableCell>
                <TableCell>{automation.trigger}</TableCell>
                <TableCell>{automation.sendBy}</TableCell>
                <TableCell className="text-right tabular-nums">{automation.runs}</TableCell>
                <TableCell>{automation.result}</TableCell>
                <TableCell>
                  <StatusBadge status={automation.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </Page>
  )
}
