"use client"

import {
  ClockIcon,
  CornerDownRightIcon,
  MessageSquareIcon,
  SendIcon,
  TagIcon,
  ZapIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import {
  InputField,
  SelectField,
  SwitchField,
  TextareaField,
} from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"
import { usePropertyPath } from "@/hooks/use-property-path"

import { useSaveAutomation } from "../client/use-automation"
import {
  automationFormSchema,
  fallbacks,
  sendMethods,
  triggers,
  type Automation,
  type AutomationFormValues,
} from "../schema"

export function AutomationForm({ automation }: { automation: Automation }) {
  const router = useRouter()
  const { base } = usePropertyPath()
  const save = useSaveAutomation(automation.id)
  const form = useForm<AutomationFormValues>({
    resolver: zodResolver(automationFormSchema),
    defaultValues: automation,
  })
  const [message, sendBy] = useWatch({ control: form.control, name: ["message", "sendBy"] })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => {
        toast.add({ title: "Automation saved", type: "success" })
        router.push(`${base}/automation/${automation.id}`)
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
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving" : "Save automation"}
          </Button>
        }
      >
        <FormSection title="Starts when">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField control={form.control} name="name" icon={<TagIcon />} placeholder="Arrival reminder" label="Name" />
            <SelectField control={form.control} name="trigger" icon={<ZapIcon />} placeholder="Choose when it runs" label="Trigger" options={triggers} />
          </div>
        </FormSection>
        <FormSection title="Wait">
          <InputField control={form.control} name="waitHours" icon={<ClockIcon />} placeholder="24" label="Wait before sending" type="number" suffix="hours" />
        </FormSection>
        <FormSection title="Send message">
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField control={form.control} name="sendBy" icon={<SendIcon />} placeholder="Choose a channel" label="Send by" options={sendMethods} />
              <SelectField control={form.control} name="fallback" icon={<CornerDownRightIcon />} placeholder="Choose a backup" label="If not delivered" options={fallbacks} />
            </div>
            <TextareaField control={form.control} name="message" icon={<MessageSquareIcon />} placeholder={"Namaste {guest}, we look forward to seeing you tomorrow."} label="Message" rows={4} />
          </div>
        </FormSection>
        <FormSection title="Then">
          <SwitchField
            control={form.control}
            name="createTask"
            label="Create a task for the front desk"
            description="When the guest does not answer within 4 hours."
          />
        </FormSection>
      </FormCard>
      <SectionCard title="Preview" description={`Sent by ${sendBy}`} className="xl:sticky xl:top-20">
        <div className="flex flex-col gap-4">
          <div className="rounded-lg bg-background p-3">
            <Bubble variant="outline" className="max-w-full">
              <BubbleContent className="bg-card!">
                {message
                  .replaceAll("{guest_name}", "Kabita")
                  .replaceAll("{room_type}", "Standard Garden")
                  .replaceAll("{check_in}", "24 December")
                  .replaceAll("{check_out}", "26 December")
                  .replaceAll("{deposit}", "NPR 4,773")
                  .replaceAll("{property}", "Himalayan Retreat")}
              </BubbleContent>
            </Bubble>
          </div>
        </div>
      </SectionCard>
    </form>
  )
}
