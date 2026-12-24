import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
}
