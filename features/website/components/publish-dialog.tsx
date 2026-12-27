"use client"

import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"

import { useSaveWebsite, useWebsite } from "../client/use-website"

export function PublishDialog({ propertyId }: { propertyId: string }) {
  const { data: website } = useWebsite(propertyId)
  const save = useSaveWebsite(propertyId)

  return (
    <ConfirmDialog data-ph-capture-attribute-button="publish_website"
      disabled={!website?.unpublished}
      title="Publish your website?"
      description="Your latest saved text and template are marked as published."
      confirm="Publish now"
      confirmVariant="default"
      onConfirm={() =>
        save.mutate(
          { publish: true },
          { onSuccess: () => toast.add({ title: "Website published", type: "success" }) },
        )
      }
    >
      {website?.unpublished ? "Publish" : "Published"}
    </ConfirmDialog>
  )
}
