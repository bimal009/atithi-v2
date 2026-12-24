"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useOnboarding } from "../client/use-onboarding"
import { RoomsStepForm } from "../components/rooms-step-form"

export function RoomsPage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  return <RoomsStepForm values={data.rooms} />
}
