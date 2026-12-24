"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useOnboarding } from "../client/use-onboarding"
import { OrganizationStepForm } from "../components/organization-step-form"

export function OrganizationPage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  return <OrganizationStepForm values={data.organization} />
}
