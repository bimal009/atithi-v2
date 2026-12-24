"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useOnboarding } from "../client/use-onboarding"
import { BookingStepForm } from "../components/booking-step-form"

export function BookingRulesPage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  return <BookingStepForm values={data.booking} />
}
