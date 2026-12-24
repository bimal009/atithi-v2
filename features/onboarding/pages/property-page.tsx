"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useOnboarding } from "../client/use-onboarding"
import { PropertyStepForm } from "../components/property-step-form"

export function PropertyPage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  return <PropertyStepForm values={data.property} />
}
