import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/shared/logo"

import { NAV_LINKS } from "../api/content"

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:px-6">
        <Link href="/">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden gap-1 rounded-full bg-card p-1 text-sm md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-4 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex md:ml-0 items-center gap-1 sm:gap-2">
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Log in
          </Link>
          <Link href="/register" className={buttonVariants()}>
            Start free trial
          </Link>
        </div>
      </div>
    </header>
  )
}
