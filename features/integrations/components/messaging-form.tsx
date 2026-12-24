"use client"

import {
  UserRoundIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { SelectField, SwitchField } from "@/components/shared/form-fields"
import { SectionCard } from "@/components/shared/section-card"

import { useSaveIntegration } from "../client/use-integrations"
import { messagingSchema, type MessagingValues } from "../schema"

export function MessagingForm({ id, settings }: { id: string; settings: MessagingValues }) {
  const save = useSaveIntegration(id)
  const form = useForm<MessagingValues>({
    resolver: zodResolver(messagingSchema),
    defaultValues: settings,
  })

  return (
    <form
      onSubmit={form.handleSubmit((values) => save.mutate(values))}
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      <SectionCard title="How messages are handled">
        <div className="flex flex-col gap-5">
          <SelectField control={form.control} name="sendTo" icon={<UserRoundIcon />} placeholder="Choose who gets them" label="Send new chats to" options={["Front desk", "Sarita Poudel", "Anyone"]} />
          <div>
            <SwitchField control={form.control} name="greeting" label="Greeting for new visitors" />
            <SwitchField control={form.control} name="awayReply" label="Reply when the desk is closed" description="22:00 to 07:00, Nepal time." />
          </div>
          <Button type="submit" className="self-end" disabled={save.isPending}>
            Save changes
          </Button>
        </div>
      </SectionCard>
      <SectionCard title="How guests see it" description="First message, outside desk hours">
        <div className="flex flex-col gap-2 rounded-lg bg-background p-3">
          <Bubble variant="outline">
            <BubbleContent className="bg-card!">
              Namaste, do you have a room for 24 December?
            </BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent className="bg-foreground! text-background!">
              Namaste! Our desk opens at 7:00. Tell us your dates and number of guests, and we will
              reply with prices first thing.
            </BubbleContent>
          </Bubble>
        </div>
      </SectionCard>
    </form>
  )
}
