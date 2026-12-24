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
  title,
  description,
  action,
  flush,
  className,
  children,
}: {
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
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction className="flex gap-2">{action}</CardAction>}
      </CardHeader>
      {flush ? children : <CardContent>{children}</CardContent>}
    </Card>
  )
}
