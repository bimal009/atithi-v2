"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import { usePublishWebsite, useWebsite } from "../client/use-website"

export function PublishDialog() {
  const { data: website } = useWebsite()
  const publish = usePublishWebsite()
  const changes = website?.changes ?? []

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button disabled={changes.length === 0} />}>
        {changes.length === 0 ? "Published" : "Publish"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Publish {changes.length} changes?</AlertDialogTitle>
          <AlertDialogDescription>
            They go live on {website?.domain} in about a minute.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="list-disc pl-5 text-sm">
          {changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              publish.mutate(undefined, {
                onSuccess: () => toast.add({ title: "Website published", type: "success" }),
              })
            }
          >
            Publish now
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
