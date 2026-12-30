"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { PLANS } from "@/features/plans/api/plans"
import {
  BILLING_PERIOD,
  periodLabels,
  PLAN_ID,
  SUBSCRIPTION_STATUS,
  subscriptionLabels,
  subscriptionMethods,
} from "@/features/plans/schema"
import { formatDate, formatNpr } from "@/lib/format"

import type { getSubscriptions } from "../api/admin"
import { useDeleteSubscription, useReviewSubscription, useUpdateSubscription } from "../client/use-admin"
import { updateSubscriptionSchema, type UpdateSubscription } from "../schema"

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
  const remove = useDeleteSubscription()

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
                <div className="flex justify-end gap-2">
                {item.status === "pending" && (
                  <>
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
                  </>
                )}
                  <SubscriptionDialog
                    subscriptionId={item.id}
                    payment={{ planId: item.planId, period: item.period, method: item.method, status: item.status, amount: item.amount, reference: item.reference, endsOn: item.endsAt?.slice(0, 10) ?? "" }}
                  />
                  <ConfirmDialog
                    title="Delete this payment?"
                    description="The hotel loses the time this payment gave. This cannot be undone."
                    confirm="Delete"
                    onConfirm={() => remove.mutate(item.id)}
                    variant="outline"
                    size="sm"
                    disabled={remove.isPending}
                  >
                    Delete
                  </ConfirmDialog>
                </div>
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

function SubscriptionDialog({ subscriptionId, payment }: { subscriptionId: string; payment: UpdateSubscription }) {
  const [open, setOpen] = useState(false)
  const save = useUpdateSubscription()
  const form = useForm<UpdateSubscription>({ resolver: zodResolver(updateSubscriptionSchema) })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { subscriptionId, ...values },
      {
        onSuccess: () => {
          toast.add({ title: "Saved", type: "success" })
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset(payment)
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Edit payment</DialogTitle>
            <DialogDescription>Changing the end date changes how long the hotel has its plan.</DialogDescription>
          </DialogHeader>
          <SelectField control={form.control} name="planId" label="Plan" options={PLAN_ID.options} labels={Object.fromEntries(PLANS.map((plan) => [plan.id, plan.name]))} />
          <SelectField control={form.control} name="period" label="For" options={BILLING_PERIOD.options} labels={periodLabels} />
          <SelectField control={form.control} name="method" label="Paid with" options={subscriptionMethods} />
          <SelectField control={form.control} name="status" label="Status" options={SUBSCRIPTION_STATUS.options} labels={subscriptionLabels} />
          <InputField control={form.control} name="amount" label="Amount" type="number" />
          <InputField control={form.control} name="reference" label="Payment reference" />
          <InputField control={form.control} name="endsOn" label="Ends on" type="date" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
