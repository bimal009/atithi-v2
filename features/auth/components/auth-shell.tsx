import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { Logo } from "@/components/shared/logo"
import { buttonVariants } from "@/components/ui/button"

export function AuthShell({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action: { text?: string; label: string; href: string }
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-muted px-4">
      <nav className="flex items-center justify-between py-3 md:px-6 md:py-4">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          <ArrowLeftIcon />
          Back
        </Link>
      </nav>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <header className="flex flex-col items-center pt-2 pb-5 text-center sm:px-6 sm:pb-6">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-xs text-balance text-muted-foreground">{description}</p>
        </header>
        <main className="sm:px-3">
          <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 sm:p-6">{children}</div>
        </main>
        <p className="py-5 text-center sm:px-6 text-muted-foreground">
          {action.text}{" "}
          <Link href={action.href} className="font-semibold text-foreground hover:underline">
            {action.label}
          </Link>
        </p>
      </div>
    </div>
  )
}
