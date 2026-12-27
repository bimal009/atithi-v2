"use client"

import { GlobeIcon } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Page, PageHeader } from "@/components/layout/page"

import { WebsiteTabs } from "../components/website-tabs"

export function DomainPage({ propertyId }: { propertyId: string }) {
  return (
    <Page>
      <PageHeader title="Domain" description="The web address guests type to reach you." />
      <WebsiteTabs propertyId={propertyId} />
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <GlobeIcon />
          </EmptyMedia>
          <EmptyTitle>Custom domains are not available yet</EmptyTitle>
          <EmptyDescription>You will be able to connect your own domain once websites go live.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Page>
  )
}
