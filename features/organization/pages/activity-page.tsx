"use client"

import { ActivityIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader } from "@/components/layout/page"

export function ActivityPage() {
  return (
    <Page>
      <PageHeader title="Activity log" description="Who changed what." />
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ActivityIcon />
          </EmptyMedia>
          <EmptyTitle>Activity is not recorded yet</EmptyTitle>
          <EmptyDescription>Changes made by your team will show here once logging is added.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Page>
  )
}
