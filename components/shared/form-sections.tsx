import { Card } from "@/components/ui/card"

// One surface for a whole form. Sections sit side by side with their fields when there is room.
export function FormCard({
  actions,
  children,
}: {
  actions: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="@container gap-0 divide-y overflow-visible py-0">
      {children}
      <div className="flex flex-wrap justify-end gap-2 rounded-b-2xl bg-muted/60 px-5 py-4">
        {actions}
      </div>
    </Card>
  )
}

export function FormSection({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-4 p-5 @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:gap-8 @3xl:py-6">
      <div className="flex items-start justify-between gap-3 @3xl:flex-col @3xl:justify-start">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}
