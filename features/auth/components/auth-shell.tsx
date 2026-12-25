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
    <div className="flex min-h-svh flex-col bg-[url(/scene.webp)] bg-cover bg-center p-3 md:p-5">
      <nav className="flex h-14 items-center justify-between rounded-full glass bg-white/75 pr-2 pl-5">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          <ArrowLeftIcon />
          Back
        </Link>
      </nav>
      <div className="flex flex-1 items-center justify-center py-5 lg:justify-start lg:pl-[8vw]">
        <main className="w-full max-w-md rounded-3xl glass bg-white/85 p-6 sm:p-8 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-3">
          <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
          <p className="mt-2 mb-6 text-base text-muted-foreground">{description}</p>
          <div className="flex flex-col gap-4">{children}</div>
          <p className="mt-6 border-t pt-5 text-center text-muted-foreground">
            {action.text}{" "}
            <Link href={action.href} className="font-semibold text-primary hover:underline">
              {action.label}
            </Link>
          </p>
        </main>
      </div>
    </div>
  )
}
