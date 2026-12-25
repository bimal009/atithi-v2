"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { PoliciesForm } from "../components/policies-form"
import { SettingsShell } from "../components/settings-shell"

export function PoliciesPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings()

  if (!settings) return <PageSkeleton />

  return (
    <SettingsShell propertyId={propertyId}
      title="Booking policies"
      description="Default rules for every rate plan. Guests see these before they pay."
    >
      <PoliciesForm values={settings.policies} />
    </SettingsShell>
  )
}
