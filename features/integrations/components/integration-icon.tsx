import Image from "next/image"
import { MailIcon, MessageSquareIcon } from "lucide-react"

import type { integrationApps } from "../schema"

export function IntegrationIcon({ integration }: { integration: (typeof integrationApps)[number] }) {
  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border bg-card">
      {integration.icon ? (
        <Image src={integration.icon} alt="" width={22} height={22} />
      ) : integration.id === "email" ? (
        <MailIcon className="size-5" />
      ) : (
        <MessageSquareIcon className="size-5" />
      )}
    </span>
  )
}
