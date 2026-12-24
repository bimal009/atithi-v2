import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function UserAvatar({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const initials = name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")

  return (
    <Avatar className={className}>
      <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
    </Avatar>
  )
}
