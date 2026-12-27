import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

export function Page({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex w-full min-w-0 flex-1 flex-col gap-4 p-4 pb-10 md:p-5 md:pb-12", className)}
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
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 basis-72 items-start gap-3">
        {back && (
          <Link
            href={back.href}
            aria-label={`Back to ${back.label}`}
            className="flex size-8 shrink-0 items-center justify-center rounded-full border text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-3 text-xl font-semibold tracking-tight md:text-2xl">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 max-w-[70ch] text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  )
}

// Each shape follows the page it stands in for, so the layout does not jump when data arrives.
export function PageSkeleton({
  variant = "list",
}: {
  variant?: "list" | "cards" | "dashboard" | "form" | "settings" | "detail" | "document" | "inbox"
}) {
  return (
    <Page
      role="status"
      aria-label="Loading"
      className={cn(
        (variant === "form" || variant === "detail") && "mx-auto max-w-6xl",
        variant === "settings" && "mx-auto max-w-5xl",
        variant === "document" && "mx-auto max-w-3xl",
      )}
    >
      {variant !== "inbox" && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
      )}

      {variant === "list" && (
        <>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-9 w-64 max-w-full" />
            <Skeleton className="h-9 w-32" />
          </div>
          <div className="panel divide-y">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex items-center gap-4 p-4">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/5 max-sm:hidden" />
                <Skeleton className="ml-auto h-4 w-20" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "cards" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="panel flex flex-col gap-3 p-4">
              <Skeleton className="aspect-16/9 w-full" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      )}

      {variant === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </>
      )}

      {(variant === "form" || variant === "settings") && (
        <div className={cn("grid items-start gap-5", variant === "form" && "xl:grid-cols-[minmax(0,1fr)_340px]")}>
          <div className="flex flex-col gap-5">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index} className="panel flex flex-col gap-4 p-5">
                <Skeleton className="h-5 w-32" />
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }, (_, field) => (
                    <div key={field} className="flex flex-col gap-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {variant === "form" && <Skeleton className="h-72 rounded-xl" />}
        </div>
      )}

      {variant === "detail" && (
        <>
          <Skeleton className="h-52 w-full rounded-xl" />
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-52 rounded-xl" />
          </div>
        </>
      )}

      {variant === "document" && <Skeleton className="h-[36rem] w-full rounded-xl" />}

      {variant === "inbox" && (
        <div className="panel flex h-[70svh] overflow-hidden">
          <div className="flex w-full flex-col gap-4 p-3 md:w-88 md:border-r">
            <Skeleton className="h-9 w-full" />
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
          <div className="hidden flex-1 flex-col justify-end gap-3 p-5 md:flex">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-10 w-2/5 self-end" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      )}
    </Page>
  )
}
