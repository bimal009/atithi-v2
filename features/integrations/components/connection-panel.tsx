"use client"

import { useQueryState } from "nuqs"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import type { IntegrationProvider } from "@/lib/core/types"

import { useConnections, useDisconnect, useSubscribePage } from "../client/use-integrations"
import { WhatsappSignup } from "./whatsapp-signup"

const panels: Record<IntegrationProvider, { title: string; description: string; connect: string; path?: string }> = {
  messenger: {
    title: "Facebook Page",
    description: "Messages sent to a connected Page are saved for this property.",
    connect: "Connect a Page",
    path: "facebook",
  },
  instagram: {
    title: "Instagram account",
    description: "Needs a professional account. In Instagram settings, allow connected tools to read messages.",
    connect: "Connect Instagram",
    path: "instagram",
  },
  whatsapp: {
    title: "WhatsApp number",
    description: "Use a number that is not active in the WhatsApp app on a phone.",
    connect: "Connect WhatsApp",
  },
  gmail: {
    title: "Gmail address",
    description: "New emails from guests arrive in the Inbox. Your team answers them, not the assistant.",
    connect: "Connect Gmail",
    path: "gmail",
  },
}

export function ConnectionPanel({ propertyId, provider }: { propertyId: string; provider: IntegrationProvider }) {
  const { data: connections } = useConnections(propertyId)
  const disconnect = useDisconnect()
  const subscribe = useSubscribePage()
  // Set by the provider's callback when something went wrong.
  const [error] = useQueryState("error")
  const { title, description, connect, path } = panels[provider]
  const accounts = connections?.filter((item) => item.provider === provider) ?? []
  const connectUrl = `/api/v1/integrations/${path}/${propertyId}/connect`

  return (
    <SectionCard
      title={title}
      description={description}
      action={
        // One account for each property.
        connections && accounts.length === 0 && path && (
          // A full page load, because the provider asks for permission on its own site.
          <a href={connectUrl} className={buttonVariants({ size: "sm" })}>
            <PlusIcon />
            {connect}
          </a>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {error && <p className="text-sm text-destructive">{error}</p>}
        {connections && accounts.length === 0 && (
          provider === "whatsapp" ? (
            <WhatsappSignup propertyId={propertyId} />
          ) : (
            <p className="text-sm text-muted-foreground">Nothing is connected yet.</p>
          )
        )}
        {accounts.map((account) => (
          <div key={account.id} className="flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{account.accountName ?? title}</p>
              {provider !== "gmail" && (
                <p className="text-xs text-muted-foreground">ID {account.externalAccountId}</p>
              )}
            </div>
            <StatusBadge status={account.connected ? "Connected" : "Not connected"} />
            {provider === "messenger" && (
              <Button variant="outline" size="sm" disabled={subscribe.isPending} onClick={() => subscribe.mutate(account.id)}>
                {account.connected ? "Reconnect" : "Connect"}
              </Button>
            )}
            {(provider === "instagram" || provider === "gmail") && (
              <a href={connectUrl} className={buttonVariants({ variant: "outline", size: "sm" })}>
                Reconnect
              </a>
            )}
            <ConfirmDialog
              variant="ghost"
              size="icon-sm"
              aria-label={`Disconnect ${account.accountName ?? title}`}
              disabled={disconnect.isPending}
              title={`Disconnect ${account.accountName ?? title}?`}
              description="New messages stop arriving. Saved conversations are kept."
              confirm="Disconnect"
              onConfirm={() => disconnect.mutate(account.id)}
            >
              <Trash2Icon />
            </ConfirmDialog>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
