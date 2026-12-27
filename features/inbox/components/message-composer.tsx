"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { FileTextIcon, SendIcon, ZapIcon } from "lucide-react"
import { useQueryStates } from "nuqs"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group"

import { useQuickReplies, useSendMessage, useTemplates } from "../client/use-inbox"
import { messageFormSchema, type MessageFormValues, type ReplyValues } from "../schema"
import { inboxParams } from "../search-params"

export function MessageComposer({ conversationId, propertyId }: { conversationId: string; propertyId: string }) {
  const [, setParams] = useQueryStates(inboxParams)
  const sendMessage = useSendMessage(conversationId)
  const { data: templates } = useTemplates(propertyId, { limit: "100" })
  const { data: quickReplies } = useQuickReplies(propertyId, { limit: "100" })
  const [chosen, setChosen] = useState<NonNullable<typeof templates>["items"][number]>()
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: { text: "" },
  })

  const send = (values: ReplyValues) =>
    sendMessage.mutate(values, {
      onSuccess: () => {
        if ("text" in values) form.reset()
        // The chat is no longer waiting, so follow it to the Open tab.
        setParams({ chat: conversationId, tab: "Open" })
      },
    })
  const onSubmit = form.handleSubmit(send)

  return (
    <form onSubmit={onSubmit} className="border-t p-3">
      {/* A template goes out at once, so it is shown first. */}
      {chosen && (
        <div className="mb-3 rounded-xl border bg-muted p-3 text-sm">
          <p className="font-medium">{chosen.name}</p>
          <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{chosen.text}</p>
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setChosen(undefined)}>
              Cancel
            </Button>
            <Button data-ph-capture-attribute-button="send_template"
              type="button"
              size="sm"
              disabled={sendMessage.isPending}
              onClick={() => {
                send({ templateId: chosen.id })
                setChosen(undefined)
              }}
            >
              Send template
            </Button>
          </div>
        </div>
      )}
      <Controller
        control={form.control}
        name="text"
        render={({ field, fieldState }) => (
          <>
            <InputGroup>
              <InputGroupTextarea
                {...field}
                rows={2}
                aria-label="Write a reply"
                placeholder="Write a reply"
                aria-invalid={fieldState.invalid}
              />
              <InputGroupAddon align="block-end">
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="sm" />}>
                    <ZapIcon />
                    Quick reply
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-80">
                    {quickReplies?.items.length === 0 && <DropdownMenuItem disabled>No quick replies yet</DropdownMenuItem>}
                    {quickReplies?.items.map((reply) => (
                      <DropdownMenuItem
                        key={reply.shortcut}
                        onClick={() => form.setValue("text", reply.text)}
                      >
                        <span className="font-mono text-xs text-primary">{reply.shortcut}</span>
                        <span className="truncate">{reply.text}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="sm" />}>
                    <FileTextIcon />
                    Template
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-80">
                    {templates?.items.length === 0 && <DropdownMenuItem disabled>No templates yet</DropdownMenuItem>}
                    {templates?.items.map((template) => (
                      <DropdownMenuItem key={template.id} onClick={() => setChosen(template)}>
                        <span className="truncate">{template.name}</span>
                        {template.whatsappStatus === "APPROVED" && (
                          <span className="ml-auto text-xs text-success">WhatsApp</span>
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button data-ph-capture-attribute-button="send_reply" type="submit" size="sm" className="ml-auto" disabled={sendMessage.isPending}>
                  <SendIcon />
                  Send
                </Button>
              </InputGroupAddon>
            </InputGroup>
            <FieldError className="mt-1.5 text-xs" errors={[fieldState.error]} />
          </>
        )}
      />
    </form>
  )
}
