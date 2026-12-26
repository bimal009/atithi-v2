"use client"

import { useQueryState } from "nuqs"
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"

import { useConnections, useDisconnect, useSubscribePage } from "../client/use-integrations"

export function MessengerPanel({ propertyId }: { propertyId: string }) {
  const { data: connections } = useConnections(propertyId)
  const disconnect = useDisconnect()
  const subscribe = useSubscribePage()
  // Set by the Facebook callback when something went wrong.
  const [error] = useQueryState("error")
  const pages = connections?.filter((item) => item.provider === "messenger") ?? []

  return (
    <SectionCard
      title="Facebook Page"
      description="Messages sent to a connected Page are saved for this property."
      action={
        // One Page for each property.
        connections && pages.length === 0 && (
          // A full page load, because Facebook asks for permission on its own site.
          <a href={`/api/v1/integrations/facebook/${propertyId}/connect`} className={buttonVariants({ size: "sm" })}>
            <PlusIcon />
            Connect a Page
          </a>
        )
      }
    >
      <div className="flex flex-col gap-3">
        {error && <p className="text-sm text-destructive">{error}</p>}
        {pages.length === 0 && <p className="text-sm text-muted-foreground">No Page is connected yet.</p>}
        {pages.map((page) => (
          <div key={page.id} className="flex items-center gap-3 rounded-xl border px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{page.accountName ?? "Facebook Page"}</p>
              <p className="text-xs text-muted-foreground">Page ID {page.externalAccountId}</p>
            </div>
            <StatusBadge status={page.connected ? "Connected" : "Not connected"} />
            <Button variant="outline" size="sm" disabled={subscribe.isPending} onClick={() => subscribe.mutate(page.id)}>
              {page.connected ? "Reconnect" : "Connect"}
            </Button>
            <ConfirmDialog
              variant="ghost"
              size="icon-sm"
              aria-label={`Disconnect ${page.accountName ?? "Page"}`}
              disabled={disconnect.isPending}
              title={`Disconnect ${page.accountName ?? "this Page"}?`}
              description="New messages stop arriving. Saved conversations are kept."
              confirm="Disconnect"
              onConfirm={() => disconnect.mutate(page.id)}
            >
              <Trash2Icon />
            </ConfirmDialog>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
