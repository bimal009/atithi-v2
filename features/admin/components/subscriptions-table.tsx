"use client"

import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { PLANS } from "@/features/plans/api/plans"
import { periodLabels, subscriptionLabels } from "@/features/plans/schema"
import { formatDate, formatNpr } from "@/lib/format"

import type { getSubscriptions } from "../api/admin"
import { useReviewSubscription } from "../client/use-admin"

export function SubscriptionsTable({
  payments,
  page,
  onPageChange,
}: {
  payments: Awaited<ReturnType<typeof getSubscriptions>>
  page: number
  onPageChange: (page: number) => void
}) {
  const review = useReviewSubscription()

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Hotel</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Sent</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Action</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <TwoLine title={item.organization.name} description={item.organization.phone} />
              </TableCell>
              <TableCell>
                {PLANS.find((plan) => plan.id === item.planId)!.name}, {periodLabels[item.period]}
              </TableCell>
              <TableCell>
                {item.method} {item.reference}
              </TableCell>
              <TableCell className="tabular-nums">{formatDate(item.createdAt, "d MMM yyyy")}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNpr(item.amount)}</TableCell>
              <TableCell>
                <StatusBadge status={subscriptionLabels[item.status]} />
              </TableCell>
              <TableCell>
                {item.status === "pending" && (
                  <div className="flex justify-end gap-2">
                    <ConfirmDialog
                      title={`Approve ${formatNpr(item.amount)}?`}
                      description={`Check that ${item.method} ${item.reference} is in your account. The plan starts at once.`}
                      confirm="Approve"
                      confirmVariant="default"
                      onConfirm={() => review.mutate({ subscriptionId: item.id, status: "active" })}
                      size="sm"
                      disabled={review.isPending}
                    >
                      Approve
                    </ConfirmDialog>
                    <ConfirmDialog
                      title="Reject this payment?"
                      description="The hotel can send another reference."
                      confirm="Reject"
                      onConfirm={() => review.mutate({ subscriptionId: item.id, status: "rejected" })}
                      variant="outline"
                      size="sm"
                      disabled={review.isPending}
                    >
                      Reject
                    </ConfirmDialog>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
          {payments.items.length === 0 && <TableEmpty columns={7} title="No payments" />}
        </TableBody>
      </Table>
      <TablePagination page={page} total={payments.total} noun="payments" onPageChange={onPageChange} />
    </Card>
  )
}
