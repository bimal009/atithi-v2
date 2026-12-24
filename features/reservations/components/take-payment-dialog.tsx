"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  BanknoteIcon,
  WalletIcon,
} from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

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

import { useTakePayment } from "../client/use-reservations"

const methods = ["Cash", "eSewa", "Khalti", "Fonepay", "Card"] as const

export function TakePaymentDialog({
  reservationId,
  guest,
  due,
}: {
  reservationId: string
  guest: string
  due: number
}) {
  const [open, setOpen] = useState(false)
  const takePayment = useTakePayment(reservationId)

  const form = useForm({
    resolver: zodResolver(
      z.object({
        amount: z
          .number("Enter an amount")
          .positive("Enter an amount")
          .max(due, `The balance is ${formatNpr(due)}`),
        method: z.enum(methods),
      })
    ),
    values: { amount: due, method: "Cash" as const },
  })

  const onSubmit = form.handleSubmit(({ amount }) =>
    takePayment.mutate(amount, {
      onSuccess: () => {
        setOpen(false)
        toast.add({
          title: "Payment recorded",
          description: `${formatNpr(amount)} from ${guest}.`,
          type: "success",
        })
      },
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="w-full" />}>
        <BanknoteIcon />
        Take payment
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Take payment</DialogTitle>
            <DialogDescription>
              {guest} still owes {formatNpr(due)}.
            </DialogDescription>
          </DialogHeader>
          <InputField control={form.control} name="amount" icon={<BanknoteIcon />} placeholder="6500" label="Amount" type="number" prefix="NPR" />
          <SelectField control={form.control} name="method" icon={<WalletIcon />} placeholder="Choose a method" label="Method" options={methods} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={takePayment.isPending}>
              Record payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
