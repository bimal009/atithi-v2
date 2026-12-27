"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { SecurityForm } from "../components/security-form"
import { SettingsShell } from "../components/settings-shell"

export function SecurityPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings(propertyId)

  if (!settings) return <PageSkeleton variant="settings" />

  return (
    <SettingsShell propertyId={propertyId}
      title="Property security"
      description="Saved for later. These rules are not enforced yet."
    >
      <SecurityForm propertyId={propertyId} values={settings.security} />
    </SettingsShell>
  )
}
