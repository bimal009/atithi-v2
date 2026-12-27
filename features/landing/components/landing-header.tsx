import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/shared/logo"

import { NAV_LINKS } from "../api/content"

export function LandingHeader() {
  return (
    <header className="sticky top-3 z-40 px-3">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 rounded-full glass bg-white/75 pr-2.5 pl-6">
        <Link href="/">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden gap-1 text-sm font-medium md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-4 py-2 hover:bg-white">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex md:ml-0 items-center gap-1 sm:gap-2">
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Log in
          </Link>
          <Link data-ph-capture-attribute-button="start_trial_header" href="/register" className={buttonVariants()}>
            Start free trial
          </Link>
        </div>
      </div>
    </header>
  )
}
