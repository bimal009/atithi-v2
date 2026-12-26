import { Suspense } from "react"
import type { Metadata } from "next"

import { PageSkeleton } from "@/components/layout/page"
import { GuestChatPage } from "@/features/assistant/pages/guest-chat-page"

export const metadata: Metadata = { title: "Test chat" }

export default function Page({ params }: PageProps<"/properties/[propertyId]/chat">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      {params.then(({ propertyId }) => (
        <GuestChatPage propertyId={propertyId} />
      ))}
    </Suspense>
  )
}
