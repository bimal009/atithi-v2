import type { Metadata } from "next"

import { NotificationsPage } from "@/features/settings/pages/notifications-page"

export const metadata: Metadata = { title: "Notifications" }

export default function Page() {
  return <NotificationsPage />
}
