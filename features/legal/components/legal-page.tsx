import Link from "next/link"

import { Logo } from "@/components/shared/logo"
import { LandingFooter } from "@/features/landing/components/landing-footer"

export type LegalSection = { title: string; id?: string; text?: string[]; list?: string[] }

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) {
  return (
    <div className="bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 md:px-6">
          <Link href="/" aria-label="Hi Atithi home">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated 27 December 2026</p>
        <p className="mt-6 leading-relaxed">{intro}</p>
        {sections.map(({ title: heading, id, text, list }) => (
          <section key={heading} id={id} className="mt-10 scroll-mt-20">
            <h2 className="text-xl font-semibold">{heading}</h2>
            {text?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
            {list && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                {list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </main>
      <LandingFooter />
    </div>
  )
}
