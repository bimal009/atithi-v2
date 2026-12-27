import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export function Closing() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
      <div className="rounded-4xl bg-primary px-4 py-16 text-center text-primary-foreground lg:py-20">
        <h2 className="mx-auto max-w-xl text-3xl font-bold tracking-tight text-balance md:text-5xl">
          Start with your rooms and a few photos
        </h2>
        <p className="mx-auto mt-4 max-w-md">Add your room types and prices, choose a design and publish your website.</p>
        <Link data-ph-capture-attribute-button="start_trial_closing"
          href="/register"
          className={buttonVariants({ size: "lg", variant: "outline", className: "mt-7 text-foreground" })}
        >
          Start free trial
        </Link>
      </div>
    </section>
  )
}
