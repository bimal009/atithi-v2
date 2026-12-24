"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useOnboarding } from "../client/use-onboarding"
import { WebsiteStepForm } from "../components/website-step-form"

export function WebsitePage() {
  const { data } = useOnboarding()

  if (!data) return <PageSkeleton />

  return <WebsiteStepForm values={data.website} />
}
