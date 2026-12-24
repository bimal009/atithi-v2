"use client"

import { useState } from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { TOUR } from "../api/content"

export function BookingTour() {
  const [step, setStep] = useState(TOUR[0].id)

  return (
    <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-16 md:px-6 lg:pt-24">
      <div className="rounded-3xl bg-card p-5 md:p-10">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance md:text-5xl">
          A guest books on your website. Then what?
        </h2>
        <Tabs
          orientation="vertical"
          value={step}
          onValueChange={setStep}
          className="mt-10 flex-col gap-8 lg:flex-row lg:gap-14"
        >
          <TabsList
            variant="line"
            aria-label="What happens after a booking"
            className="w-full shrink-0 items-stretch gap-2 p-0 lg:w-80 lg:justify-start"
          >
            {TOUR.map((item) => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="h-auto flex-none flex-col items-start gap-1.5 rounded-2xl px-4 py-3 text-left lg:py-4 whitespace-normal after:hidden bg-background group-data-[variant=line]/tabs-list:data-active:bg-primary data-active:text-primary-foreground data-active:hover:text-primary-foreground"
              >
                <span className="text-base font-semibold">{item.title}</span>
                <span className={cn("font-normal", step === item.id ? "text-primary-foreground" : "text-muted-foreground max-lg:hidden")}>
                  {item.text}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          {TOUR.map((item) => (
            <TabsContent
              key={item.id}
              value={item.id}
              className="min-w-0 flex-1 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
            >
              <Image
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 860px, 95vw"
                className="w-full rounded-3xl border"
              />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
