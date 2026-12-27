"use client"

import {
  BotIcon,
  LanguagesIcon,
  ScrollTextIcon,
  UserRoundIcon,
} from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField, SelectField, SwitchField, TextareaField } from "@/components/shared/form-fields"
import { FormCard, FormSection } from "@/components/shared/form-sections"
import { SectionCard } from "@/components/shared/section-card"
import { useMembers } from "@/features/member/client/use-member"

import { useSaveAssistant } from "../client/use-assistant"
import { assistantLanguages, countWords, createAssistantSchema, MAX_INSTRUCTION_WORDS, welcomeMessage, type CreateAssistant } from "../schema"
import { WebsiteChatCard } from "./website-chat-card"

export function AssistantForm({ propertyId, assistant }: { propertyId: string; assistant: CreateAssistant }) {
  const save = useSaveAssistant(propertyId)
  const { data: members = [] } = useMembers()
  // Invited people are listed too, because nobody can accept an invite yet.
  const memberNames = Object.fromEntries(
    members
      .filter((member) => member.role === "Owner" || member.propertyIds.includes(propertyId))
      .map((member) => [member.id, member.name])
  )
  const form = useForm<CreateAssistant>({
    resolver: zodResolver(createAssistantSchema),
    defaultValues: assistant,
  })
  const [name, handOverMemberId, instructions] = useWatch({
    control: form.control,
    name: ["name", "handOverMemberId", "instructions"],
  })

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
        <FormSection title="Assistant">
          <SwitchField control={form.control} name="enabled" label="Reply to guests automatically" description="When off, messages wait in the Inbox for your team." />
        </FormSection>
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
            <SelectField control={form.control} name="language" icon={<LanguagesIcon />} placeholder="Choose a language" label="Default language" options={assistantLanguages} />
            <SelectField control={form.control} name="handOverMemberId" icon={<UserRoundIcon />} placeholder="Choose a member" label="Hand over to" options={Object.keys(memberNames)} labels={memberNames} />
          </div>
        </FormSection>
        <FormSection title="Instructions" description="Added after the system instructions. Guests do not see them.">
          <TextareaField control={form.control} name="instructions" icon={<ScrollTextIcon />} rows={5} label="Extra instructions" description={`${countWords(instructions)} of ${MAX_INSTRUCTION_WORDS} words`} placeholder="Mention free airport pickup for stays of 3 nights or more." />
        </FormSection>
        <FormSection title="Website chatbot" description="The chat button guests see on your website.">
          <SwitchField control={form.control} name="websiteChat" label="Show the chatbot" />
        </FormSection>
      </FormCard>
      <div className="flex min-w-0 flex-col gap-5">
      <SectionCard title="Example chat" description="Guests always see that they are talking to an assistant">
        <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
          <Bubble align="end">
            <BubbleContent className="bg-info! text-white!">{welcomeMessage}</BubbleContent>
          </Bubble>
          <Bubble variant="outline">
            <BubbleContent className="bg-white!">Kotha chha? 2 jana, 27 December</BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent className="bg-info! text-white!">
              Namaste! For 2 people on 27 December I have Standard Garden at NPR 6,400 before tax.
              Would you like me to hold it?
            </BubbleContent>
          </Bubble>
          <Bubble variant="outline">
            <BubbleContent className="bg-white!">Can I bring my dog?</BubbleContent>
          </Bubble>
          <Bubble align="end">
            <BubbleContent className="bg-info! text-white!">
              I am not sure about that. I will ask {memberNames[handOverMemberId ?? ""] ?? "our team"} and
              they will reply here soon.
            </BubbleContent>
          </Bubble>
          <p className="text-center text-xs text-muted-foreground">{name}</p>
        </div>
      </SectionCard>
      <WebsiteChatCard propertyId={propertyId} />
      </div>
    </form>
  )
}
