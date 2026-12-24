"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, TrashIcon } from "lucide-react"
import { useFieldArray, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { InputField } from "@/components/shared/form-fields"

import { useSaveStep } from "../client/use-onboarding"
import { roomsStepSchema, type RoomsStep } from "../schema"
import { StepShell } from "./step-shell"

export function RoomsStepForm({ values }: { values: RoomsStep }) {
  const save = useSaveStep("/onboarding/booking")
  const form = useForm<RoomsStep>({
    resolver: zodResolver(roomsStepSchema),
    defaultValues: values,
  })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "rooms" })

  return (
    <StepShell
      step={2}
      title="Add your rooms"
      description="Give each room type a first room number. We number the rest in order."
      isPending={save.isPending}
      onSubmit={form.handleSubmit((rooms) => save.mutate({ rooms }))}
    >
      <div className="divide-y border-y">
        {fields.map((field, index) => (
          <fieldset key={field.id} className="py-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">Room type {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove room type ${index + 1}`}
                onClick={() => remove(index)}
              >
                <TrashIcon />
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <InputField control={form.control} name={`rooms.${index}.name`} label="Name" />
              <InputField control={form.control} name={`rooms.${index}.count`} label="Number of rooms" type="number" />
              <InputField control={form.control} name={`rooms.${index}.firstNumber`} label="First room number" type="number" />
              <InputField control={form.control} name={`rooms.${index}.rate`} label="Price per night" type="number" prefix="NPR" />
            </div>
          </fieldset>
        ))}
        {fields.length === 0 && (
          <p className="py-6 text-sm text-muted-foreground">
            No room types yet. Add one to continue.
          </p>
        )}
      </div>
      <FieldError errors={[form.formState.errors.rooms?.root ?? form.formState.errors.rooms]} />
      <Button
        type="button"
        variant="outline"
        className="self-start"
        onClick={() => append({ name: "", count: NaN, firstNumber: NaN, rate: NaN })}
      >
        <PlusIcon />
        Add room type
      </Button>
    </StepShell>
  )
}
