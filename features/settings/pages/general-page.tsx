"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { ArchiveProperty } from "../components/archive-property"
import { GeneralForm } from "../components/general-form"
import { SettingsShell } from "../components/settings-shell"

export function GeneralPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings()

  if (!settings) return <PageSkeleton />

  return (
    <SettingsShell propertyId={propertyId}
      title="General settings"
      description="Changes appear on your website and invoices."
    >
      <GeneralForm values={settings.general} />
      <ArchiveProperty name={settings.general.name} />
    </SettingsShell>
  )
}
