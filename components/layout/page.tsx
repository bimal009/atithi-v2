import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function Page({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto flex w-full max-w-[100rem] min-w-0 flex-1 flex-col gap-6 p-4 md:p-6 lg:px-8", className)}
      {...props}
    />
  )
}

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  back?: { href: string; label: string }
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 basis-72">
        {back && (
          <Link
            href={back.href}
            className="mb-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            {back.label}
          </Link>
        )}
        <h1 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-[80ch] text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <Page aria-busy="true">
      <span className="sr-only" role="status">
        Loading
      </span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Card className="gap-5 p-5">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-6">
            <Skeleton className="h-4 flex-2" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </Card>
    </Page>
  )
}
