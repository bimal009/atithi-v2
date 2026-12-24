import Link from "next/link"

import { Logo } from "@/components/shared/logo"

// A horizontal rule that runs across the page, with a cross where it meets each side rail.
function Rule() {
  const cross =
    "absolute -top-1.5 size-3 before:absolute before:inset-x-0 before:top-1.5 before:h-px before:bg-input after:absolute after:inset-y-0 after:left-1.5 after:w-px after:bg-input"

  return (
    <div aria-hidden className="relative h-px">
      <span className="absolute left-1/2 h-px w-screen -translate-x-1/2 bg-border" />
      <span className={`${cross} -left-1.5`} />
      <span className={`${cross} -right-1.5`} />
    </div>
  )
}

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
    <div className="flex min-h-svh justify-center overflow-hidden bg-background px-4">
      <div className="flex w-full max-w-md flex-col justify-center border-x">
        <header className="flex flex-col items-center px-6 pt-10 pb-8 text-center">
          <Link href="/" className="mb-8">
            <Logo />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 max-w-xs text-balance text-muted-foreground">{description}</p>
        </header>
        <Rule />
        <main className="p-3">
          <div className="flex flex-col gap-4 rounded-2xl border bg-card p-6 sm:p-8">{children}</div>
        </main>
        <Rule />
        <p className="px-6 pt-8 pb-10 text-center text-muted-foreground">
          {action.text}{" "}
          <Link href={action.href} className="font-semibold text-foreground hover:underline">
            {action.label}
          </Link>
        </p>
      </div>
    </div>
  )
}
