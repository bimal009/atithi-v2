"use client"

import { useState } from "react"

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
import { cn } from "@/lib/utils"

// The button that opens it takes any Button prop; `children` is its label.
export function ConfirmDialog({
  title,
  description,
  details,
  confirm,
  cancel = "Cancel",
  confirmVariant = "destructive",
  onConfirm,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "title" | "onClick"> & {
  title: string
  description: string
  /** Anything to show between the description and the buttons. */
  details?: React.ReactNode
  confirm: string
  cancel?: string
  confirmVariant?: React.ComponentProps<typeof Button>["variant"]
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button {...props} />} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {details}
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction
            variant={confirmVariant}
            className={cn(
              confirmVariant === "destructive" &&
                "border-transparent bg-destructive text-white hover:bg-destructive/90"
            )}
            onClick={() => {
              setOpen(false)
              onConfirm()
            }}
          >
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
