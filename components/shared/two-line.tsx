export function TwoLine({
  title,
  description,
}: {
  title: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <div className="truncate font-medium">{title}</div>
      {description && (
        <div className="truncate text-xs text-muted-foreground">
          {description}
        </div>
      )}
    </div>
  )
}
