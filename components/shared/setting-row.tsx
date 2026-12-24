export function SettingRow({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b py-3.5 first:pt-0 last:border-0 last:pb-0">
      <div className="min-w-52 flex-1">
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="mt-0.5 max-w-prose text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  )
}
