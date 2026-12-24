"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { InputField, SwitchField } from "@/components/shared/form-fields"

import { useSaveStep } from "../client/use-onboarding"
import { bookingStepSchema, type BookingStep } from "../schema"
import { StepShell } from "./step-shell"

export function BookingStepForm({ values }: { values: BookingStep }) {
  const save = useSaveStep("/onboarding/website")
  const form = useForm<BookingStep>({
    resolver: zodResolver(bookingStepSchema),
    defaultValues: values,
  })
  const takeDeposit = useWatch({ control: form.control, name: "takeDeposit" })

  return (
    <StepShell
      step={3}
      title="Set your booking rules"
      description="These apply to every room. You can set exceptions later in rate plans."
      isPending={save.isPending}
      onSubmit={form.handleSubmit((booking) => save.mutate({ booking }))}
    >
      <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <InputField control={form.control} name="checkIn" label="Check-in from" />
            <InputField control={form.control} name="checkOut" label="Check-out by" />
            {takeDeposit && (
              <InputField control={form.control} name="deposit" label="Deposit" type="number" suffix="%" />
            )}
          </div>
          <div>
            <SwitchField control={form.control} name="autoConfirm" label="Confirm direct bookings automatically" description="Turn off to approve each request yourself." />
            <SwitchField control={form.control} name="takeDeposit" label="Ask for a deposit" description="You collect it yourself and record it on the booking." />
            <SwitchField control={form.control} name="freeCancellation" label="Free cancellation" description="Until 48 hours before check-in. After this, the first night is charged." />
          </div>
      </div>
    </StepShell>
  )
}
