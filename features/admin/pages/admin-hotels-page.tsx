"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { InputField, SelectField } from "@/components/shared/form-fields"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { TableEmpty } from "@/components/shared/table-empty"
import { TablePagination } from "@/components/shared/table-pagination"
import { TwoLine } from "@/components/shared/two-line"
import { PLANS, TRIAL_DAYS } from "@/features/plans/api/plans"
import {
  assignTrialSchema,
  BILLING_PERIOD,
  periodLabels,
  PLAN_ID,
  subscriptionMethods,
  type AssignTrial,
} from "@/features/plans/schema"
import { formatDate } from "@/lib/format"

import { useAddPlan, useAdminOrganizations, useAssignTrial, useDeleteHotel, useUpdateHotel } from "../client/use-admin"
import { AddCreditsDialog } from "../components/add-credits-dialog"
import { addPlanSchema, updateHotelSchema, type AddPlan, type UpdateHotel } from "../schema"

export function AdminHotelsPage() {
  const [{ q, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
  })
  const { data: hotels } = useAdminOrganizations({ q, page: String(page) })
  const remove = useDeleteHotel()

  if (!hotels) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Hotels" description="Every organization and what it has paid for." />
      <SearchInput placeholder="Name, email or phone" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      <Card className="gap-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hotel</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Properties</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Paid until</TableHead>
              <TableHead>Trial until</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hotels.items.map(({ id, name, phone, email, createdAt, trialEndsAt, properties, subscriptions: [latest] }) => (
              <TableRow key={id}>
                <TableCell>
                  <TwoLine title={name} description={phone} />
                </TableCell>
                <TableCell>{email}</TableCell>
                <TableCell className="text-right tabular-nums">{properties.length}</TableCell>
                <TableCell>{latest ? PLANS.find((plan) => plan.id === latest.planId)!.name : "None"}</TableCell>
                <TableCell className="tabular-nums">
                  {latest?.endsAt ? formatDate(latest.endsAt, "d MMM yyyy") : "Not paid"}
                </TableCell>
                <TableCell className="tabular-nums">{trialEndsAt ? formatDate(trialEndsAt, "d MMM yyyy") : "No trial"}</TableCell>
                <TableCell className="tabular-nums">{formatDate(createdAt, "d MMM yyyy")}</TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <TrialDialog organizationId={id} name={name} />{" "}
                  <AddCreditsDialog organizationId={id} name={name} />{" "}
                  <PlanDialog organizationId={id} name={name} />{" "}
                  <HotelDialog organizationId={id} hotel={{ name, phone, email }} />{" "}
                  <ConfirmDialog
                    title={`Delete ${name}?`}
                    description="Its properties, rooms, bookings, payments and team are deleted for good. This cannot be undone."
                    confirm="Delete"
                    onConfirm={() => remove.mutate(id)}
                    variant="outline"
                    size="sm"
                    disabled={remove.isPending}
                  >
                    Delete
                  </ConfirmDialog>
                </TableCell>
              </TableRow>
            ))}
            {hotels.items.length === 0 && <TableEmpty columns={8} title="No hotel matches" />}
          </TableBody>
        </Table>
        <TablePagination page={page} total={hotels.total} noun="hotels" onPageChange={(value) => setParams({ page: value })} />
      </Card>
    </Page>
  )
}

function TrialDialog({ organizationId, name }: { organizationId: string; name: string }) {
  const [open, setOpen] = useState(false)
  const assign = useAssignTrial()
  const form = useForm<AssignTrial>({
    resolver: zodResolver(assignTrialSchema),
    defaultValues: { days: TRIAL_DAYS },
  })

  const onSubmit = form.handleSubmit((values) =>
    assign.mutate(
      { organizationId, ...values },
      {
        onSuccess: () => {
          toast.add({ title: `${name} has a ${values.days} day trial`, type: "success" })
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Give trial</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Give {name} a trial</DialogTitle>
            <DialogDescription>It starts today and replaces any earlier trial.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="days" type="number" label="Days" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={assign.isPending}>
              Give trial
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function HotelDialog({ organizationId, hotel }: { organizationId: string; hotel: UpdateHotel }) {
  const [open, setOpen] = useState(false)
  const save = useUpdateHotel()
  const form = useForm<UpdateHotel>({ resolver: zodResolver(updateHotelSchema) })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { organizationId, ...values },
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
        if (next) form.reset(hotel)
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Edit {hotel.name}</DialogTitle>
            <DialogDescription>Contact details of the organization.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="name" label="Name" />
          <InputField control={form.control} name="phone" label="Phone" />
          <InputField control={form.control} name="email" label="Email" type="email" />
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

function PlanDialog({ organizationId, name }: { organizationId: string; name: string }) {
  const [open, setOpen] = useState(false)
  const save = useAddPlan()
  const form = useForm<AddPlan>({ resolver: zodResolver(addPlanSchema) })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { organizationId, ...values },
      {
        onSuccess: () => {
          toast.add({ title: `Plan added to ${name}`, type: "success" })
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) form.reset({ planId: "growth", period: "yearly", method: "eSewa", reference: "" })
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Add plan</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add a plan for {name}</DialogTitle>
            <DialogDescription>For a payment you already received. The list price with VAT is recorded.</DialogDescription>
          </DialogHeader>
          <SelectField control={form.control} name="planId" label="Plan" options={PLAN_ID.options} labels={Object.fromEntries(PLANS.map((plan) => [plan.id, plan.name]))} />
          <SelectField control={form.control} name="period" label="For" options={BILLING_PERIOD.options} labels={periodLabels} />
          <SelectField control={form.control} name="method" label="Paid with" options={subscriptionMethods} />
          <InputField control={form.control} name="reference" label="Payment reference" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              Add plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
