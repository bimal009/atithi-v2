"use client"

import { ArrowUpIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { CleaningStatus } from "@/features/room/schema"

import { useUpdateCleaningStatus } from "../client/use-housekeeping"
import type { CleaningTask } from "../schema"

const NEXT_STEP: Record<CleaningStatus, { label: string; status: CleaningStatus }> = {
  Dirty: { label: "Start", status: "Cleaning" },
  Cleaning: { label: "Done", status: "Clean" },
  Clean: { label: "Inspect", status: "Inspected" },
  Inspected: { label: "Reopen", status: "Dirty" },
}

export function CleaningCard({ task }: { task: CleaningTask }) {
  const updateStatus = useUpdateCleaningStatus(task.id)
  const next = NEXT_STEP[task.cleaningStatus]

  return (
    <Card className={task.urgent ? "border-primary ring-1 ring-primary" : undefined}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl leading-7 font-semibold tabular-nums">{task.number}</h3>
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
          {task.note && <p className="font-medium">{task.note}</p>}
          <p className="text-sm text-muted-foreground">{task.guest ?? "No guest"}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="self-end"
          disabled={updateStatus.isPending}
          onClick={() => updateStatus.mutate({ cleaningStatus: next.status })}
        >
          {next.label}
        </Button>
      </CardContent>
    </Card>
  )
}
