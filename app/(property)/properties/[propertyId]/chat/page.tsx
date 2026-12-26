import type { Metadata } from "next"

import { ChatTestPage } from "@/features/assistant/pages/chat-test-page"

export const metadata: Metadata = { title: "Chat test" }

export default function Page() {
  return <ChatTestPage />
}
