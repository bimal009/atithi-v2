import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/shared/logo"
import { TwoLine } from "@/components/shared/two-line"

const parts = [
  { title: "Organization", description: "Business name, PAN and contact" },
  { title: "Property", description: "Name, address and description" },
  { title: "Rooms", description: "Room types, room numbers and prices" },
  { title: "Booking rules", description: "Check-in time, deposit and cancellation" },
  { title: "Website", description: "Pick a template you can edit later" },
]

export function WelcomePage() {
  return (
    <div className="flex min-h-svh flex-col bg-card">
      <header className="flex h-16 items-center border-b px-4 md:px-10">
        <Logo />
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 p-6 md:p-10 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Namaste, Bimal. Let us set up your first property.
          </h1>
          <p className="mt-3 max-w-prose text-muted-foreground">
            You can stop at any point. We save each step, and staff cannot see the property until
            you finish.
          </p>
          <ol className="mt-7 max-w-md divide-y border-y text-sm">
            {parts.map((part, index) => (
              <li key={part.title} className="flex items-baseline gap-4 py-2.5">
                <span className="w-4 text-muted-foreground tabular-nums">{index + 1}</span>
                <TwoLine title={part.title} description={part.description} />
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/onboarding/organization" className={buttonVariants({ size: "lg" })}>
              Start setup
            </Link>
            <Link href="/overview" className={buttonVariants({ size: "lg", variant: "ghost" })}>
              Explore with sample data
            </Link>
          </div>
        </div>
        <Image
          src="/images/thamel.jpg"
          alt="Brick hotel in Kathmandu"
          width={1200}
          height={960}
          priority
          className="aspect-5/4 w-full rounded-xl object-cover"
        />
      </main>
    </div>
  )
}
