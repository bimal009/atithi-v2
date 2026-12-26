"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, UserIcon } from "lucide-react"
import { useQueryStates } from "nuqs"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"
import { TablePagination } from "@/components/shared/table-pagination"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChannelIcon } from "@/components/shared/channel-label"
import { SearchInput } from "@/components/shared/filters"
import { UserAvatar } from "@/components/shared/user-avatar"
import { cn } from "@/lib/utils"

import { useCreateConversation } from "../client/use-inbox"
import { newConversationSchema, type Conversation, type NewConversationValues } from "../schema"
import { inboxParams, inboxTabs } from "../search-params"

function NewConversationDialog({ propertyId }: { propertyId: string }) {
  const [open, setOpen] = useState(false)
  const [, setParams] = useQueryStates(inboxParams)
  const create = useCreateConversation(propertyId)
  const form = useForm<NewConversationValues>({
    resolver: zodResolver(newConversationSchema),
    defaultValues: { name: "" },
  })

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: ({ id }) => {
        setParams({ chat: id, tab: "Open", q: "", page: 1 })
        form.reset()
        setOpen(false)
      },
      onError: (error) => toast.add({ title: error.message, type: "error" }),
    })
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <PlusIcon />
        New conversation
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>New conversation</DialogTitle>
          </DialogHeader>
          <InputField control={form.control} name="name" icon={<UserIcon />} placeholder="Sita Sharma" label="Guest name" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={create.isPending}>
              Start conversation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ConversationList({
  propertyId,
  conversations,
  counts,
  total,
  activeId,
  className,
}: {
  propertyId: string
  conversations: Conversation[]
  counts: Record<string, number>
  total: number
  activeId?: string
  className?: string
}) {
  const [{ tab, q, page }, setParams] = useQueryStates(inboxParams)

  return (
    <div className={cn("flex w-full shrink-0 flex-col border-r md:w-88", className)}>
      <div className="flex flex-col gap-2 border-b p-3">
        <NewConversationDialog propertyId={propertyId} />
        <div className="*:w-full!">
          <SearchInput placeholder="Search guests" value={q} onChange={(value) => setParams({ q: value, page: 1 })} />
        </div>
        <Tabs value={tab} onValueChange={(value) => setParams({ tab: value, page: 1 })}>
          <TabsList variant="line">
            {inboxTabs.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {counts[name.toLowerCase()] ?? 0}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 flex-1">
        <ul className="divide-y">
          {conversations.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === activeId}
                onClick={() => setParams({ chat: item.id })}
                className="flex w-full gap-3 px-4 py-3.5 text-left hover:bg-muted aria-current:bg-accent"
              >
                <span className="relative self-start">
                  <UserAvatar name={item.guest} className="size-9" />
                  <span className="absolute -right-1 -bottom-1 rounded-full bg-white p-0.5">
                    <ChannelIcon channel={item.channel} size={13} />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2">
                    <span className="truncate text-base font-semibold">{item.guest}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {item.time}
                    </span>
                  </span>
                  <span className={cn("mt-0.5 flex items-center gap-2 text-sm", item.unread && "font-semibold")}>
                    <span className="min-w-0 flex-1 truncate">{item.preview}</span>
                    {item.unread && <span role="img" aria-label="Unread" className="size-2 shrink-0 rounded-full bg-primary" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.tag}</span>
                </span>
              </button>
            </li>
          ))}
          {conversations.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-muted-foreground">
              No conversations here
            </li>
          )}
        </ul>
      </ScrollArea>
      {total > 0 && (
        <TablePagination page={page} total={total} noun="chats" onPageChange={(page) => setParams({ page })} />
      )}
    </div>
  )
}
