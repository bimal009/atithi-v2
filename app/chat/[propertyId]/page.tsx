import type { Metadata } from "next"

import { WebsiteChatPage } from "@/features/assistant/pages/website-chat-page"

export const metadata: Metadata = { title: "Chat" }

export default function Page() {
  return <WebsiteChatPage />
}
