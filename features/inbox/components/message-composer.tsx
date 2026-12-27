"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SendIcon, ZapIcon } from "lucide-react"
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

import { useQuickReplies, useSendMessage } from "../client/use-inbox"
import { messageFormSchema, type MessageFormValues } from "../schema"
import { inboxParams } from "../search-params"

export function MessageComposer({ conversationId, propertyId }: { conversationId: string; propertyId: string }) {
  const [, setParams] = useQueryStates(inboxParams)
  const sendMessage = useSendMessage(conversationId)
  const { data: quickReplies } = useQuickReplies(propertyId, { limit: "100" })
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(messageFormSchema),
    defaultValues: { text: "" },
  })

  const onSubmit = form.handleSubmit(({ text }) =>
    sendMessage.mutate(text, {
      onSuccess: () => {
        form.reset()
        // The chat is no longer waiting, so follow it to the Open tab.
        setParams({ chat: conversationId, tab: "Open" })
      },
    })
  )

  return (
    <form onSubmit={onSubmit} className="border-t p-3">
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
                <Button type="submit" size="sm" className="ml-auto" disabled={sendMessage.isPending}>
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
