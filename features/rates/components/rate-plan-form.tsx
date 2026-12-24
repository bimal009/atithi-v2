"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  InputField,
  RadioField,
  SelectField,
  SwitchField,
} from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"
import { formatNumber } from "@/lib/format"
import { usePropertyPath } from "@/hooks/use-property-path"
import type { RoomType } from "@/features/room-type/schema"

import { planPrice } from "../api/rates"
import { useSaveRatePlan } from "../client/use-rates"
import {
  adjustments,
  cancellationRules,
  paymentRules,
  priceModes,
  ratePlanFormSchema,
  type RatePlan,
  type RatePlanFormValues,
} from "../schema"

export function RatePlanForm({
  plan,
  roomTypes,
}: {
  plan?: RatePlan
  roomTypes: RoomType[]
}) {
  const router = useRouter()
  const { base } = usePropertyPath()
  const saveRatePlan = useSaveRatePlan(plan?.id)

  const form = useForm<RatePlanFormValues>({
    resolver: zodResolver(ratePlanFormSchema),
    defaultValues: plan ?? {
      name: "",
      priceMode: "Follow another plan",
      adjustment: "Less a percentage",
      amount: 10,
      cancellation: "Free until 48 hours before",
      payment: "30% deposit",
      breakfast: false,
      minNights: 1,
      active: true,
    },
  })

  const [priceMode, adjustment, amount] = useWatch({
    control: form.control,
    name: ["priceMode", "adjustment", "amount"],
  })

  const onSubmit = form.handleSubmit((values) =>
    saveRatePlan.mutate(values, {
      onSuccess: () => {
        toast.add({ title: `${values.name} saved`, type: "success" })
        router.push(`${base}/rate-plans`)
      },
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      <FormCard
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => form.reset()}>
            Discard
          </Button>
          <Button type="submit" disabled={saveRatePlan.isPending}>
            {saveRatePlan.isPending ? "Saving" : "Save plan"}
          </Button>
          </>
        }
      >
        <FormSection title="Price rule">
          <div className="flex flex-col gap-5">
            <InputField control={form.control} name="name" label="Name guests see" />
            <RadioField
              control={form.control}
              name="priceMode"
              label="How is the price set?"
              options={[
                {
                  value: priceModes[0],
                  description: "Follows Room only, and changes on its own when that plan changes.",
                },
                { value: priceModes[1], description: "Uses the price saved on each room type." },
              ]}
            />
            {priceMode === "Follow another plan" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField control={form.control} name="adjustment" label="Adjust by" options={adjustments} />
                <InputField
                  control={form.control}
                  name="amount"
                  label="Amount"
                  type="number"
                  suffix={adjustment.endsWith("percentage") ? "%" : "NPR"}
                />
              </div>
            )}
          </div>
        </FormSection>
        <FormSection title="Rules">
          <div className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectField control={form.control} name="cancellation" label="Cancellation" options={cancellationRules} />
              <SelectField control={form.control} name="payment" label="Payment" options={paymentRules} />
              <InputField control={form.control} name="minNights" label="Minimum stay" type="number" suffix="nights" />
            </div>
            <div>
              <SwitchField control={form.control} name="breakfast" label="Breakfast included" />
              <SwitchField control={form.control} name="active" label="On sale" description="Turn off to pause this plan on your website." />
            </div>
          </div>
        </FormSection>
      </FormCard>
      <SectionCard title="Price preview" description="Per night, before tax" flush>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room type</TableHead>
              <TableHead className="text-right">Room only</TableHead>
              <TableHead className="text-right">This plan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {roomTypes.map((type) => (
              <TableRow key={type.id}>
                <TableCell>{type.name}</TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {formatNumber(type.rate)}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatNumber(
                    planPrice({ priceMode, adjustment, amount: amount || 0 }, type.rate)
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
    </form>
  )
}
