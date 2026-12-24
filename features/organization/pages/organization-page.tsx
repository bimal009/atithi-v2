"use client"

import { redirect } from "next/navigation"

import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { useOrganization } from "../client/use-organization"
import { InvoiceHeaderPreview } from "../components/invoice-header-preview"
import { OrganizationForm } from "../components/organization-form"

export function OrganizationPage() {
  const { data: organization } = useOrganization()

  if (organization === undefined) return <PageSkeleton />
  if (!organization) redirect("/onboarding")

  return (
    <Page>
      <PageHeader
        title="Organization profile"
        description="Legal details shared by all your properties. They appear on invoices."
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <OrganizationForm organization={organization} />
        <InvoiceHeaderPreview organization={organization} />
      </div>
    </Page>
  )
}
