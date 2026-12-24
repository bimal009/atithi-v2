import Link from "next/link"
import { MapPinOffIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function NotFound() {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MapPinOffIcon />
        </EmptyMedia>
        <EmptyTitle>This page does not exist</EmptyTitle>
        <EmptyDescription>
          The link may be old, or the record belongs to another property.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Link href="/overview" className={buttonVariants()}>
          Back to portfolio
        </Link>
        <Link href="/properties" className={buttonVariants({ variant: "outline" })}>
          See properties
        </Link>
      </EmptyContent>
    </Empty>
  )
}
