"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { PoliciesForm } from "../components/policies-form"
import { SettingsShell } from "../components/settings-shell"

export function PoliciesPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings(propertyId)

  if (!settings) return <PageSkeleton variant="settings" />

  return (
    <SettingsShell propertyId={propertyId}
      title="Booking policies"
      description="The booking assistant tells guests these rules. Charges are not made automatically."
    >
      <PoliciesForm propertyId={propertyId} values={settings.policies} />
    </SettingsShell>
  )
}
