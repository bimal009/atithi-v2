import Link from "next/link"

import { Logo } from "@/components/shared/logo"

import { CONTACT } from "@/lib/constants"

import { NAV_LINKS } from "../api/content"

export function LandingFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 text-sm md:flex-row md:items-start md:justify-between md:px-6">
        <div>
          <Logo />
          <p className="mt-4 text-muted-foreground">A product of Chautari Labs, Butwal, Nepal</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={`/${link.href}`} className="hover:underline">
              {link.label}
            </a>
          ))}
          <Link href="/login" className="hover:underline">
            Log in
          </Link>
          <Link href="/privacy-policy" className="hover:underline">
            Privacy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/refund-policy" className="hover:underline">
            Refunds
          </Link>
        </nav>
        <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="tabular-nums hover:underline">
          WhatsApp {CONTACT.phone}
        </a>
      </div>
    </footer>
  )
}
