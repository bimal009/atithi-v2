"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  BanknoteIcon,
  HashIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react"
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
import { InputField, SelectField } from "@/components/shared/form-fields"
import { formatNpr } from "@/lib/format"

import { useRecordPayment } from "../client/use-payments"
import { paymentFormSchema, paymentMethods, type PaymentFormValues } from "../schema"

export function RecordPaymentDialog() {
  const [open, setOpen] = useState(false)
  const recordPayment = useRecordPayment()
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { guest: "", reservationId: "HA-", method: "Cash" },
  })

  const onSubmit = form.handleSubmit((values) =>
    recordPayment.mutate(values, {
      onSuccess: () => {
        toast.add({
          title: "Payment recorded",
          description: `${formatNpr(values.amount)} from ${values.guest}.`,
          type: "success",
        })
        form.reset()
        setOpen(false)
      },
    })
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
          <InputField control={form.control} name="guest" icon={<UserIcon />} placeholder="Anisha Gurung" label="Guest" />
          <InputField control={form.control} name="reservationId" icon={<HashIcon />} placeholder="Booking number" label="Booking" />
          <SelectField control={form.control} name="method" icon={<WalletIcon />} placeholder="Choose a method" label="Method" options={paymentMethods} />
          <InputField control={form.control} name="amount" icon={<BanknoteIcon />} placeholder="6500" label="Amount" type="number" prefix="NPR" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={recordPayment.isPending}>
              Save payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
