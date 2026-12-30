"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SearchInput } from "@/components/shared/filters"
import { InputField, SelectField } from "@/components/shared/form-fields"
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
import { PLANS } from "@/features/plans/api/plans"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BILLING_PERIOD,
  periodLabels,
  PLAN_ID,
  SUBSCRIPTION_STATUS,
  subscriptionLabels,
  subscriptionMethods,
} from "@/features/plans/schema"

import { useAddPlan, useAdminOrganizations, useAdminSubscriptions } from "../client/use-admin"
import { SubscriptionsTable } from "../components/subscriptions-table"
import { addSubscriptionSchema, type AddSubscription } from "../schema"

export function AdminSubscriptionsPage() {
  const [{ q, status, page }, setParams] = useQueryStates({
    q: parseAsString.withDefault(""),
    status: parseAsStringLiteral(SUBSCRIPTION_STATUS.options),
    page: parseAsInteger.withDefault(1),
  })
  const { data: payments } = useAdminSubscriptions({ q, page: String(page), ...(status && { status }) })

  if (!payments) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Subscriptions" description="Payments sent by hotels. Check the reference before you approve.">
        <NewSubscriptionDialog />
      </PageHeader>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          value={status ?? "all"}
          onValueChange={(value) =>
            setParams({ status: SUBSCRIPTION_STATUS.options.find((item) => item === value) ?? null, page: 1 })
          }
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {SUBSCRIPTION_STATUS.options.map((item) => (
              <TabsTrigger key={item} value={item}>
                {subscriptionLabels[item]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <SearchInput placeholder="Hotel or reference" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
      </div>
      <SubscriptionsTable payments={payments} page={page} onPageChange={(value) => setParams({ page: value })} />
    </Page>
  )
}

function NewSubscriptionDialog() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  // The list gives ten at a time, so the search narrows it.
  const { data: organizations } = useAdminOrganizations({ q: search, page: "1" })
  const save = useAddPlan()
  const form = useForm<AddSubscription>({ resolver: zodResolver(addSubscriptionSchema) })
  const items = organizations?.items ?? []

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.add({ title: "Subscription added", type: "success" })
        setOpen(false)
      },
    })
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setSearch("")
          form.reset({ organizationId: "", planId: "growth", period: "yearly", method: "eSewa", reference: "" })
        }
        setOpen(next)
      }}
    >
      <DialogTrigger render={<Button />}>Add subscription</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add a subscription</DialogTitle>
            <DialogDescription>For a payment you already received. The list price with VAT is recorded.</DialogDescription>
          </DialogHeader>
          <SearchInput
            placeholder="Find an organization"
            value={search}
            onChange={(value) => {
              setSearch(value)
              form.setValue("organizationId", "")
            }}
          />
          <SelectField
            control={form.control}
            name="organizationId"
            label="Organization"
            options={items.map((item) => item.id)}
            labels={Object.fromEntries(items.map((item) => [item.id, item.name]))}
          />
          <SelectField control={form.control} name="planId" label="Plan" options={PLAN_ID.options} labels={Object.fromEntries(PLANS.map((plan) => [plan.id, plan.name]))} />
          <SelectField control={form.control} name="period" label="For" options={BILLING_PERIOD.options} labels={periodLabels} />
          <SelectField control={form.control} name="method" label="Paid with" options={subscriptionMethods} />
          <InputField control={form.control} name="reference" label="Payment reference" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={save.isPending}>
              Add subscription
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
