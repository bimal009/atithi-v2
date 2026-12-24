import Link from "next/link"
import { ArrowLeftIcon, CheckIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/shared/logo"
import { cn } from "@/lib/utils"

export const steps = [
  { label: "Organization", href: "/onboarding/organization" },
  { label: "Property", href: "/onboarding/property" },
  { label: "Rooms", href: "/onboarding/rooms" },
  { label: "Booking rules", href: "/onboarding/booking" },
  { label: "Website", href: "/onboarding/website" },
]

export function StepShell({
  step,
  title,
  description,
  isPending,
  onSubmit,
  children,
}: {
  step: number
  title: string
  description: string
  isPending: boolean
  onSubmit: React.FormEventHandler
  children: React.ReactNode
}) {
  const isLast = step === steps.length - 1

  return (
    <div className="grid min-h-svh grid-cols-[minmax(0,1fr)] content-start bg-card lg:grid-cols-[280px_minmax(0,1fr)] lg:content-stretch">
      <aside className="flex min-w-0 flex-col gap-4 border-b bg-background p-4 lg:sticky lg:top-0 lg:h-svh lg:gap-8 lg:border-r lg:border-b-0 lg:p-6">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/overview" className={buttonVariants({ variant: "ghost", size: "sm", className: "lg:hidden" })}>
            Exit setup
          </Link>
        </div>
        <ol className="flex gap-1 overflow-x-auto lg:flex-col">
          {steps.map((item, index) => (
            <li
              key={item.href}
              aria-current={index === step ? "step" : undefined}
              className={cn(
                "flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground",
                index < step && "text-foreground",
                index === step && "bg-accent font-semibold text-accent-foreground"
              )}
            >
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full border border-input text-xs tabular-nums",
                  index < step && "border-success bg-success text-primary-foreground",
                  index === step && "border-primary"
                )}
              >
                {index < step ? <CheckIcon className="size-3" /> : index + 1}
              </span>
              <span className={cn(index !== step && "max-lg:sr-only")}>{item.label}</span>
            </li>
          ))}
        </ol>
        <Link href="/overview" className={buttonVariants({ variant: "outline", className: "mt-auto self-start max-lg:hidden" })}>
          Exit setup
        </Link>
      </aside>
      <form onSubmit={onSubmit} noValidate className="flex min-w-0 flex-col">
        <div className="flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-10 lg:py-14">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
        <div className="sticky bottom-0 border-t bg-card">
          <div className="flex max-w-3xl justify-between gap-3 px-4 py-4 md:px-10">
            <Link
              href={step === 0 ? "/onboarding" : steps[step - 1].href}
              className={buttonVariants({ variant: "outline" })}
            >
              <ArrowLeftIcon />
              Back
            </Link>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving" : isLast ? "Finish setup" : "Save and continue"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
