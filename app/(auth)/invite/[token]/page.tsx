import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/layout/page"
import { InvitePage } from "@/features/member/pages/invite-page"

export const metadata: Metadata = { title: "Join your team", robots: { index: false }, referrer: "no-referrer" }

export default function Page({ params }: PageProps<"/invite/[token]">) {
  return <Suspense fallback={<PageSkeleton />}>{params.then(({ token }) => <InvitePage token={token} />)}</Suspense>
}
