"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SwitchField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"

import { useSaveSettings } from "../client/use-settings"
import { alertChannels, notificationsSchema, type NotificationsValues } from "../schema"

const LABELS = { inApp: "In app", email: "Email", whatsapp: "WhatsApp" }

export function NotificationsForm({ propertyId, values }: { propertyId: string; values: NotificationsValues }) {
  const save = useSaveSettings(propertyId)
  const form = useForm<NotificationsValues>({
    resolver: zodResolver(notificationsSchema),
    defaultValues: values,
  })

  return (
    <form
      onSubmit={form.handleSubmit((notifications) => save.mutate({ notifications }))}
      noValidate
      className="max-w-5xl"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
            Save changes
          </Button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tell me about</TableHead>
              {alertChannels.map((channel) => (
                <TableHead key={channel} className="w-12 px-1 sm:w-28 sm:px-2">{LABELS[channel]}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {values.alerts.map((alert, index) => (
              <TableRow key={alert.name}>
                <TableCell className="font-medium whitespace-normal">{alert.name}</TableCell>
                {alertChannels.map((channel) => (
                  <TableCell key={channel} className="px-1 sm:px-2">
                    <Controller
                      control={form.control}
                      name={`alerts.${index}.${channel}`}
                      render={({ field }) => (
                        <Checkbox
                          aria-label={`${alert.name}, ${LABELS[channel]}`}
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <FormSection title="Quiet time">
          <SwitchField
            control={form.control}
            name="quietTime"
            label="Hold email and WhatsApp alerts from 22:00 to 06:30"
          />
        </FormSection>
      </FormCard>
    </form>
  )
}
