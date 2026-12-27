"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  BanknoteIcon,
  HashIcon,
  WalletIcon,
} from "lucide-react"
import { useForm, useWatch } from "react-hook-form"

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
import { InputField, SelectField } from "@/components/shared/form-fields"
import { formatNpr } from "@/lib/format"

import { useTakePayment } from "@/features/reservations/client/use-reservations"
import { paymentMethods } from "@/features/reservations/schema"

import { paymentFormSchema, type PaymentFormValues } from "../schema"

export function RecordPaymentDialog() {
  const [open, setOpen] = useState(false)
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { reservationId: "HA-", method: "Cash" },
  })
  const takePayment = useTakePayment(useWatch({ control: form.control, name: "reservationId" }))

  const onSubmit = form.handleSubmit(({ amount, method }) =>
    takePayment.mutate(
      { amount, method },
      {
        onSuccess: () => {
          toast.add({ title: "Payment recorded", description: formatNpr(amount), type: "success" })
          form.reset()
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <BanknoteIcon />
        Record payment
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>For money taken at the desk.</DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="reservationId" icon={<HashIcon />} placeholder="Booking number" label="Booking" />
          <SelectField control={form.control} name="method" icon={<WalletIcon />} placeholder="Choose a method" label="Method" options={paymentMethods} />
          <InputField control={form.control} name="amount" icon={<BanknoteIcon />} placeholder="6500" label="Amount" type="number" prefix="NPR" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button data-ph-capture-attribute-button="save_payment" type="submit" disabled={takePayment.isPending}>
              Save payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
