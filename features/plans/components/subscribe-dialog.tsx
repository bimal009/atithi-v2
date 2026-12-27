"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { HashIcon, WalletIcon } from "lucide-react"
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
import { PriceLines } from "@/components/shared/description-list"
import { InputField, SelectField } from "@/components/shared/form-fields"
import { CONTACT, VAT_RATE } from "@/lib/constants"
import { formatNpr } from "@/lib/format"

import { useCreateSubscription } from "../client/use-subscriptions"
import {
  createSubscriptionSchema,
  periodLabels,
  subscriptionMethods,
  type BillingPeriod,
  type CreateSubscription,
  type Plan,
} from "../schema"

export function SubscribeDialog({ plan, period, disabled }: { plan: Plan; period: BillingPeriod; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const create = useCreateSubscription()
  const form = useForm<CreateSubscription>({
    resolver: zodResolver(createSubscriptionSchema),
    // The tabs above change the period while this is closed.
    values: { planId: plan.id, period, method: "eSewa", reference: "" },
  })
  const price = plan[period]
  const vat = Math.round(price * VAT_RATE)

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => {
        toast.add({ title: "Payment sent for checking", description: "Your plan starts when we approve it.", type: "success" })
        setOpen(false)
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        disabled={disabled}
        render={<Button size="lg" variant={plan.recommended ? "default" : "outline"} className="w-full" />}
      >
        Choose {plan.name}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>
              {plan.name}, {periodLabels[period]}
            </DialogTitle>
            <DialogDescription>
              Ask for the payment details on{" "}
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="font-medium text-foreground underline">
                WhatsApp
              </a>
              , pay, then enter the reference here. Payments are not refunded, see the{" "}
              <a href="/refund-policy" target="_blank" className="font-medium text-foreground underline">
                refund policy
              </a>
              .
            </DialogDescription>
          </DialogHeader>
          <PriceLines
            items={[
              ["Plan", formatNpr(price)],
              ["VAT 13%", formatNpr(vat)],
            ]}
            total={["Total to pay", formatNpr(price + vat)]}
          />
          <SelectField control={form.control} name="method" icon={<WalletIcon />} placeholder="Choose a method" label="Paid with" options={subscriptionMethods} />
          <InputField control={form.control} name="reference" icon={<HashIcon />} placeholder="000A1B2" label="Payment reference" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button data-ph-capture-attribute-button="send_plan_payment" type="submit" disabled={create.isPending}>
              Send for approval
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
