import { ZapIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader } from "@/components/layout/page"

export function AutomationsPage() {
  return (
    <Page>
      <PageHeader title="Automation" description="Messages sent on their own before, during and after a stay." />
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ZapIcon />
          </EmptyMedia>
          <EmptyTitle>Automation is not running yet</EmptyTitle>
          <EmptyDescription>Booking confirmations and reminders will show here once sending is connected.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Page>
  )
}
