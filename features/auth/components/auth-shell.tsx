import Image from "next/image"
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
    <div className="grid min-h-svh bg-white lg:grid-cols-2 lg:p-3">
      <div className="flex flex-col px-5 py-4 sm:px-8">
        <nav className="flex h-12 items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            <ArrowLeftIcon />
            Back
          </Link>
        </nav>
        <main className="m-auto w-full max-w-sm py-10 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
          <p className="mt-2 mb-8 text-base text-muted-foreground">{description}</p>
          <div className="flex flex-col gap-5">{children}</div>
          <p className="mt-8 text-center text-muted-foreground">
            {action.text}{" "}
            <Link href={action.href} className="font-semibold text-primary hover:underline">
              {action.label}
            </Link>
          </p>
        </main>
      </div>
      <aside className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground max-lg:hidden">
        <p className="p-10 text-4xl leading-tight font-semibold tracking-tight text-balance xl:p-14 2xl:text-5xl">
          Every room, booking and guest on one screen
        </p>
        <Image
          src="/landing/screen-hotel.webp"
          alt="Hi Atithi dashboard with tonight's rooms, occupancy and guests waiting for a reply"
          width={2000}
          height={1250}
          preload
          sizes="1100px"
          className="absolute top-44 left-10 w-275 max-w-none rounded-2xl shadow-2xl xl:top-52 xl:left-14 2xl:top-60"
        />
      </aside>
    </div>
  )
}
