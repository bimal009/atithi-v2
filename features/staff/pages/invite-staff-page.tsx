"use client"

import { Page, PageHeader } from "@/components/layout/page"

import { InviteStaffForm } from "../components/invite-staff-form"

export function InviteStaffPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`

  return (
    <Page>
      <PageHeader
        back={{ href: `${base}/staff`, label: "Staff" }}
        title="Invite staff"
        description="We email them a link. They set their own password and never see yours."
      />
      <InviteStaffForm propertyId={propertyId} />
    </Page>
  )
}
