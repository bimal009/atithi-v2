"use client"

import { toast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"

import { usePublishWebsite, useWebsite } from "../client/use-website"

export function PublishDialog() {
  const { data: website } = useWebsite()
  const publish = usePublishWebsite()
  const changes = website?.changes ?? []

  return (
    <ConfirmDialog
      disabled={changes.length === 0}
      title={`Publish ${changes.length} changes?`}
      description={`They go live on ${website?.domain} in about a minute.`}
      details={
        <ul className="list-disc pl-5 text-sm">
          {changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      }
      confirm="Publish now"
      confirmVariant="default"
      onConfirm={() =>
        publish.mutate(undefined, {
          onSuccess: () => toast.add({ title: "Website published", type: "success" }),
        })
      }
    >
      {changes.length === 0 ? "Published" : "Publish"}
    </ConfirmDialog>
  )
}
