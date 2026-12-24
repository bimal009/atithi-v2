"use client"

import {
  BotIcon,
  LanguagesIcon,
  UserRoundIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField, SwitchField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"

import { useSaveAssistant } from "../client/use-automation"
import { assistantSchema, type AssistantValues } from "../schema"

export function AssistantForm({ assistant }: { assistant: AssistantValues }) {
  const save = useSaveAssistant()
  const form = useForm<AssistantValues>({
    resolver: zodResolver(assistantSchema),
    defaultValues: assistant,
  })
  const [name, handOverTo] = useWatch({ control: form.control, name: ["name", "handOverTo"] })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => toast.add({ title: "Assistant saved", type: "success" }),
    })
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]"
    >
      <FormCard
        actions={
          <Button type="submit" disabled={save.isPending}>
          Save changes
        </Button>
        }
      >
        <FormSection title="What it may do">
          <SwitchField control={form.control} name="answerQuestions" label="Answer questions about the property" description="Uses your room details, policies and quick replies." />
          <SwitchField control={form.control} name="checkRooms" label="Check free rooms and prices" />
          <SwitchField control={form.control} name="holdRooms" label="Hold a room for the guest" description="For 2 hours, then released." />
          <SwitchField control={form.control} name="confirmBookings" label="Confirm bookings by itself" description="Only after you record the deposit." />
          <SwitchField control={form.control} name="offerDiscounts" label="Offer discounts" />
        </FormSection>
        <FormSection title="How it talks">
          <div className="grid gap-4 sm:grid-cols-3">
            <InputField control={form.control} name="name" icon={<BotIcon />} placeholder="Lakeside Assistant" label="Name shown" />
            <SelectField control={form.control} name="languages" icon={<LanguagesIcon />} placeholder="Choose languages" label="Languages" options={["Nepali and English", "Nepali, English and Hindi"]} />
            <SelectField control={form.control} name="handOverTo" icon={<UserRoundIcon />} placeholder="Choose who takes over" label="Hand over to" options={["Front desk", "Sarita Poudel"]} />
          </div>
        </FormSection>
      </FormCard>
      <SectionCard title="Example chat" description="Guests always see that they are talking to an assistant">
        <div className="flex flex-col gap-3 rounded-lg bg-background p-3">
          <Bubble variant="outline">
            <BubbleContent className="bg-card!">Kotha chha? 2 jana, 27 December</BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent className="bg-foreground! text-background!">
              Namaste! For 2 people on 27 December I have Standard Garden at NPR 6,400 before tax.
              Would you like me to hold it?
            </BubbleContent>
          </Bubble>
          <Bubble variant="outline">
            <BubbleContent className="bg-card!">Can I bring my dog?</BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent className="bg-foreground! text-background!">
              I am not sure about that. I will ask the {handOverTo === "Front desk" ? "front desk" : handOverTo} and
              they will reply here soon.
            </BubbleContent>
          </Bubble>
          <p className="text-center text-xs text-muted-foreground">{name}</p>
        </div>
      </SectionCard>
    </form>
  )
}
