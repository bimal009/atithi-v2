import { SectionCard } from "@/components/shared/section-card"

import type { UpdateOrganization } from "../schema"

export function InvoiceHeaderPreview({ organization }: { organization: UpdateOrganization }) {
  return (
    <SectionCard title="On your invoices" description="Updates when you save changes.">
      <div className="rounded-lg border p-4 text-sm">
        <p className="font-semibold">{organization.name}</p>
        <p className="mt-1 text-muted-foreground">{organization.address}</p>
        <p className="text-muted-foreground">{organization.phone}</p>
        <p className="break-words text-muted-foreground">{organization.email}</p>
        <p className="mt-3 border-t pt-3 tabular-nums">PAN {organization.panNumber}</p>
      </div>
    </SectionCard>
  )
}
