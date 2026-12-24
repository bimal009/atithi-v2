import type { Metadata } from "next"

import { ConnectDomainPage } from "@/features/website/pages/connect-domain-page"

export const metadata: Metadata = { title: "Connect a domain" }

export default function Page() {
  return <ConnectDomainPage />
}
