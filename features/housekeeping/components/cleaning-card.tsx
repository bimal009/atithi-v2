"use client"

import { ArrowUpIcon, UserPlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { UserAvatar } from "@/components/shared/user-avatar"

import { useUpdateCleaningStatus } from "../client/use-housekeeping"
import type { CleaningStatus, CleaningTask } from "../schema"

const NEXT_STEP: Record<CleaningStatus, { label: string; status: CleaningStatus }> = {
  Dirty: { label: "Start", status: "Cleaning" },
  Cleaning: { label: "Done", status: "Clean" },
  Clean: { label: "Inspect", status: "Inspected" },
  Inspected: { label: "Reopen", status: "Dirty" },
}

export function CleaningCard({ task }: { task: CleaningTask }) {
  const updateStatus = useUpdateCleaningStatus()
  const next = NEXT_STEP[task.status]

  return (
    <Card className={task.urgent ? "border-primary ring-1 ring-primary" : undefined}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl leading-7 font-bold tabular-nums">{task.room}</h3>
            <p className="text-sm text-muted-foreground">{task.roomType}</p>
          </div>
          {task.urgent && (
            <Badge variant="accent">
              <ArrowUpIcon />
              First
            </Badge>
          )}
        </div>
        <div>
          <p className="font-medium">{task.note}</p>
          <p className="text-sm text-muted-foreground">{task.guest ?? "No guest"}</p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t pt-2.5">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            {task.cleaner ? (
              <UserAvatar name={task.cleaner} className="size-6" />
            ) : (
              <UserPlusIcon className="size-4" />
            )}
            <span className="truncate">{task.cleaner ?? "Not assigned"}</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={updateStatus.isPending}
            onClick={() => updateStatus.mutate({ room: task.room, status: next.status })}
          >
            {next.label}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
