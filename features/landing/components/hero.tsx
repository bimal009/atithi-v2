import Image from "next/image"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="-mt-19 bg-[linear-gradient(rgb(255_255_255/0.62),rgb(255_255_255/0.5)_30%,transparent_60%),url(/scene.webp)] mask-b-from-70% bg-cover bg-top px-4 pt-19 pb-24 md:px-6">
      <div className="mx-auto flex max-w-3xl flex-col items-center pt-12 text-center md:pt-14 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-4">
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl">
          Your hotel website, with bookings built in
        </h1>
        <p className="mt-5 max-w-lg text-lg font-medium">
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
      <div className="mx-auto mt-10 max-w-6xl rounded-4xl glass bg-white/45 p-2 md:p-3">
        <Image
          src="/landing/app-hotel.webp"
          alt="Hi Atithi dashboard with tonight's rooms, the next seven nights and arrivals"
          width={2000}
          height={1250}
          priority
          sizes="(min-width: 1280px) 1200px, 95vw"
          className="w-full rounded-3xl"
        />
      </div>
    </section>
  )
}
