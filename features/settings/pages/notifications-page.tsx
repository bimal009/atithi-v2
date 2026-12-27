"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { NotificationsForm } from "../components/notifications-form"
import { SettingsShell } from "../components/settings-shell"

export function NotificationsPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings(propertyId)

  if (!settings) return <PageSkeleton variant="settings" />

  return (
    <SettingsShell propertyId={propertyId}
      title="Notifications"
      description="Saved for this property. Alerts are not sent yet."
    >
      <NotificationsForm propertyId={propertyId} values={settings.notifications} />
    </SettingsShell>
  )
}
