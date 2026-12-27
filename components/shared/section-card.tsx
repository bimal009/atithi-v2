import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// A card with a title. Set "flush" when the content is a table that should touch the edges.
export function SectionCard({
  icon: Icon,
  title,
  description,
  action,
  flush,
  className,
  children,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  flush?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <Card className={flush ? `gap-3 pb-0 ${className ?? ""}` : className}>
      <CardHeader>
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
              <Icon className="size-4.5 text-primary" />
            </span>
          )}
          <div className="min-w-0">
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
        </div>
        {action && <CardAction className="flex gap-2">{action}</CardAction>}
      </CardHeader>
      {flush ? children : <CardContent>{children}</CardContent>}
    </Card>
  )
}
