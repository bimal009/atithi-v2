"use client"

import Link from "next/link"
import { GlobeIcon, PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"

import { useDomains } from "../client/use-website"
import { RecordsTable } from "../components/records-table"
import { WebsiteTabs } from "../components/website-tabs"

export function DomainPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data } = useDomains()

  if (!data) return <PageSkeleton />

  return (
    <Page>
      <PageHeader title="Domain" description="The web address guests type to reach you.">
        <Link href={`${base}/website/domain/connect`} className={buttonVariants()}>
          <PlusIcon />
          Connect a domain
        </Link>
      </PageHeader>
      <WebsiteTabs propertyId={propertyId} />
      <Card className="gap-0 divide-y py-0">
        {data.domains.map((domain) => (
          <div key={domain.name} className="flex flex-wrap items-center gap-4 p-5">
            <GlobeIcon className="size-5 text-muted-foreground" />
            <div className="min-w-56 flex-1">
              <p className="font-semibold">{domain.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{domain.note}</p>
            </div>
            <StatusBadge status={domain.status} />
          </div>
        ))}
      </Card>
      <SectionCard title="Records we check" flush>
        <RecordsTable records={data.records} status="Verified" />
      </SectionCard>
    </Page>
  )
}
