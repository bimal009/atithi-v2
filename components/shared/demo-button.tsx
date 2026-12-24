"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

// For actions that need the backend. Search for DemoButton to find what is left to wire up.
export function DemoButton({
  variant = "outline",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick">) {
  return (
    <Button
      variant={variant}
      onClick={() =>
        toast.add({
          title: "Not connected yet",
          description: "This action will work when the backend is ready.",
          type: "info",
        })
      }
      {...props}
    />
  )
}
