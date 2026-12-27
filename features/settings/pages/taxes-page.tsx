"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { TaxesForm } from "../components/taxes-form"
import { SettingsShell } from "../components/settings-shell"

export function TaxesPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings(propertyId)

  if (!settings) return <PageSkeleton variant="settings" />

  return (
    <SettingsShell propertyId={propertyId}
      title="Taxes and fees"
      description="Saved for your records. Bookings still charge 10% service and 13% VAT."
    >
      <TaxesForm propertyId={propertyId} values={settings.taxes} />
    </SettingsShell>
  )
}
