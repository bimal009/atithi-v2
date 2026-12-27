import type { Metadata } from "next"

import { AdminSubscriptionsPage } from "@/features/admin/pages/admin-subscriptions-page"

export const metadata: Metadata = { title: "Subscriptions" }

export default function Page() {
  return <AdminSubscriptionsPage />
}
