"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { ArchiveProperty } from "../components/archive-property"
import { GeneralForm } from "../components/general-form"
import { SettingsShell } from "../components/settings-shell"

export function GeneralPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings(propertyId)

  if (!settings) return <PageSkeleton variant="settings" />

  return (
    <SettingsShell propertyId={propertyId}
      title="General settings"
      description="Your property details and daily timings."
    >
      <GeneralForm propertyId={propertyId} values={settings.general} />
      <ArchiveProperty name={settings.general.name} />
    </SettingsShell>
  )
}
