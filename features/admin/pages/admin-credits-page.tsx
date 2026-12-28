"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"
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
import { toast } from "@/components/ui/toast"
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { InputField } from "@/components/shared/form-fields"
import { formatDate, formatNumber } from "@/lib/format"

import { useAdminCredits, useDeleteCredit, useUpdateCredit } from "../client/use-admin"
import { updateCreditSchema, type UpdateCredit } from "../schema"

export function AdminCreditsPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: rows } = useAdminCredits({ q, page: String(page) })
  const remove = useDeleteCredit()

  if (!rows) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Credits" description="What each hotel received and how much is used." />
      <SearchInput placeholder="Hotel name" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel</TableHead>
              <TableHead>Kind</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Used</TableHead>
              <TableHead>Note</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.organization.name}</TableCell>
                <TableCell>{item.kind === "plan" ? "Monthly plan" : "Top-up"}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(item.amount)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(item.used)}</TableCell>
                <TableCell>{item.note ?? "-"}</TableCell>
                <TableCell>{formatDate(item.expiresAt, "d MMM yyyy")}</TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <CreditDialog
                    creditId={item.id}
                    credit={{ amount: item.amount, note: item.note ?? "", expiresOn: item.expiresAt.slice(0, 10) }}
                  />{" "}
                  <ConfirmDialog
                    title="Delete these credits?"
                    description={item.kind === "plan" ? "A monthly plan grant is given again, unused, the next time it is needed." : "The hotel loses what is left of them."}
                    confirm="Delete"
                    onConfirm={() => remove.mutate(item.id)}
                    variant="outline"
                    size="sm"
                    disabled={remove.isPending}
                  >
                    Delete
                  </ConfirmDialog>
                </TableCell>
              </TableRow>
            ))}
            {rows.items.length === 0 && <TableEmpty columns={7} title="Nothing here yet" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={rows.total} noun="grants" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}

function CreditDialog({ creditId, credit }: { creditId: string; credit: UpdateCredit }) {
  const [open, setOpen] = useState(false)
  const save = useUpdateCredit()
  const form = useForm<UpdateCredit>({ resolver: zodResolver(updateCreditSchema) })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { creditId, ...values },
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
        if (next) form.reset(credit)
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Edit credits</DialogTitle>
            <DialogDescription>The amount cannot be lower than what is already used.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="amount" label="Credits" type="number" />
          <InputField control={form.control} name="note" label="Note" />
          <InputField control={form.control} name="expiresOn" label="Expires on" type="date" />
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
