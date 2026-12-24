import Image from "next/image"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 md:px-6">
      <div className="mx-auto flex max-w-3xl flex-col items-center pt-12 text-center md:pt-16 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-4">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl">
          Your hotel website, with bookings built in
        </h1>
        <p className="mt-5 max-w-lg text-lg text-muted-foreground">
          A website, a room calendar and a front desk in one place, made for hotels in Nepal.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Start free trial
          </Link>
          <a href="#pricing" className={buttonVariants({ size: "lg", variant: "outline" })}>
            See pricing
          </a>
        </div>
      </div>
      <div className="mt-12 rounded-3xl border border-card bg-card/60 p-2 shadow-2xl shadow-foreground/10 md:p-4">
        <Image
          src="/landing/hero.webp"
          alt="Hi Atithi dashboard with tonight's rooms, the next seven nights and arrivals"
          width={2000}
          height={1250}
          priority
          sizes="(min-width: 1280px) 1200px, 95vw"
          className="w-full rounded-2xl"
        />
      </div>
    </section>
  )
}
