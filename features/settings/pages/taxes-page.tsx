"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { TaxesForm } from "../components/taxes-form"
import { SettingsShell } from "../components/settings-shell"

export function TaxesPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings()

  if (!settings) return <PageSkeleton />

  return (
    <SettingsShell propertyId={propertyId}
      title="Taxes and fees"
      description="Ask your accountant before changing them."
    >
      <TaxesForm values={settings.taxes} />
    </SettingsShell>
  )
}
