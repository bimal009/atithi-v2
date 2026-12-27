"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CoinsIcon, HashIcon } from "lucide-react"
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
import { InputField } from "@/components/shared/form-fields"
import { CREDIT_PACKS, TOPUP_MONTHS } from "@/features/plans/api/plans"
import { addCreditsSchema, type AddCredits } from "@/features/plans/schema"
import { formatNumber } from "@/lib/format"

import { useAddCredits } from "../client/use-admin"

export function AddCreditsDialog({ organizationId, name }: { organizationId: string; name: string }) {
  const [open, setOpen] = useState(false)
  const add = useAddCredits()
  const form = useForm<AddCredits>({
    resolver: zodResolver(addCreditsSchema),
    defaultValues: { amount: CREDIT_PACKS[0].credits, note: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    add.mutate(
      { organizationId, ...values },
      {
        onSuccess: () => {
          toast.add({ title: `${formatNumber(values.amount)} credits added to ${name}`, type: "success" })
          form.reset()
          setOpen(false)
        },
      }
    )
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Add credits</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add credits to {name}</DialogTitle>
            <DialogDescription>They last {TOPUP_MONTHS} months and work only while the hotel has a plan.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {CREDIT_PACKS.map(({ credits }) => (
              <Button
                key={credits}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => form.setValue("amount", credits, { shouldValidate: true })}
              >
                {formatNumber(credits)}
              </Button>
            ))}
          </div>
          <InputField control={form.control} name="amount" type="number" icon={<CoinsIcon />} label="Credits" />
          <InputField control={form.control} name="note" icon={<HashIcon />} label="Payment reference or reason" placeholder="eSewa 000A1B2" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={add.isPending}>
              Add credits
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
