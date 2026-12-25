"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { SecurityForm } from "../components/security-form"
import { SettingsShell } from "../components/settings-shell"

export function SecurityPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings()

  if (!settings) return <PageSkeleton />

  return (
    <SettingsShell propertyId={propertyId}
      title="Property security"
      description="Protects guest details and money at this property."
    >
      <SecurityForm values={settings.security} />
    </SettingsShell>
  )
}
