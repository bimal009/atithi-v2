"use client"

import Image from "next/image"
import Link from "next/link"
import {
  ChevronRightIcon,
  CircleCheckIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageSkeleton } from "@/components/layout/page"
import { DescriptionList } from "@/components/shared/description-list"
import { Logo } from "@/components/shared/logo"

import { useOnboarding } from "../client/use-onboarding"

const base = "/properties/himalayan-retreat"

const nextSteps = [
  { title: "Invite your front desk", description: "They get their own login and permissions.", href: `${base}/staff/invite` },
]

export function CompletePage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  const { property, rooms, website, booking } = data
  const roomCount = rooms.rooms.reduce((sum, room) => sum + room.count, 0)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-16 items-center border-b bg-card px-4 md:px-6">
        <Logo />
      </header>
      <main className="mx-auto grid w-full max-w-5xl items-start gap-10 p-4 md:p-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <CircleCheckIcon className="size-9 text-success" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">
            {property.name} is ready to take bookings
          </h1>
          <p className="mt-2 text-muted-foreground">
            {roomCount} rooms are open for the next 12 months.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={base} className={buttonVariants({ size: "lg" })}>
              Open dashboard
            </Link>
            <Link href={`${base}/website`} className={buttonVariants({ size: "lg", variant: "outline" })}>
              View website
            </Link>
          </div>
          <h2 className="mt-10 mb-2 font-semibold">Good next steps</h2>
          <ul className="divide-y border-y">
            {nextSteps.map((item) => (
              <li key={item.title}>
                <Link href={item.href} className="flex items-center gap-4 py-3 hover:bg-muted/50">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">{item.description}</span>
                  </span>
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Card>
          <CardContent className="flex flex-col gap-4">
            <Image
              src="/images/himalayan.jpg"
              alt={property.name}
              width={800}
              height={533}
              className="aspect-3/2 w-full rounded-lg object-cover"
            />
            <DescriptionList
              items={[
                ["Property", `${property.name}, ${property.type}`],
                ["Address", `${property.address}, ${property.district}`],
                ["Rooms", `${roomCount} in ${rooms.rooms.length} types`],
                ["Website", `${website.address}.hiatithi.com`],
                ["Deposit", booking.takeDeposit ? `${booking.deposit}% on direct bookings` : "None"],
              ]}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
