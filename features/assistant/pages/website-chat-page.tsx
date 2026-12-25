import { ChatWindow } from "../components/chat-window"

// A sample chat: visitors are not signed in, so it cannot read the saved settings yet.
export function WebsiteChatPage() {
  return <ChatWindow name="Booking assistant" />
}
