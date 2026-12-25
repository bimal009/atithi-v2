"use client"

import { CopyIcon, ExternalLinkIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { toast } from "@/components/ui/toast"
import { SectionCard } from "@/components/shared/section-card"

export function WebsiteChatCard({ propertyId }: { propertyId: string }) {
  const link = `${window.location.origin}/chat/${propertyId}`
  const code = `<iframe src="${link}" title="Chat with us" width="380" height="560" style="border:0"></iframe>`

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    toast.add({ title: "Copied", type: "success" })
  }

  return (
    <SectionCard
      title="Add to your website"
      description="Share the link, or paste the code where the chat should appear on your site."
      action={
        <a href={link} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ExternalLinkIcon />
          Open chat
        </a>
      }
    >
      <div className="flex flex-col gap-4">
        {[
          { id: "chat-link", label: "Chat link", value: link },
          { id: "chat-code", label: "Embed code", value: code },
        ].map((item) => (
          <Field key={item.id}>
            <FieldLabel htmlFor={item.id}>{item.label}</FieldLabel>
            <InputGroup>
              <InputGroupInput id={item.id} value={item.value} readOnly />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" aria-label={`Copy ${item.label.toLowerCase()}`} onClick={() => copy(item.value)}>
                  <CopyIcon />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        ))}
      </div>
    </SectionCard>
  )
}
