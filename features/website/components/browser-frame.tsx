import { LockIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function BrowserFrame({
  url,
  className,
  children,
}: {
  url: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("w-full overflow-hidden rounded-xl border bg-card shadow-xs", className)}>
      <div className="flex h-9 items-center gap-2 bg-muted px-3 text-xs text-muted-foreground">
        <LockIcon className="size-3" />
        <span className="truncate">{url}</span>
      </div>
      {children}
    </div>
  )
}
