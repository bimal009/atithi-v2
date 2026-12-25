"use client"

import { PageSkeleton } from "@/components/layout/page"

import { useSettings } from "../client/use-settings"
import { NotificationsForm } from "../components/notifications-form"
import { SettingsShell } from "../components/settings-shell"

export function NotificationsPage({ propertyId }: { propertyId: string }) {
  const { data: settings } = useSettings()

  if (!settings) return <PageSkeleton />

  return (
    <SettingsShell propertyId={propertyId}
      title="Notifications"
      description="Your own alerts. Each person on the team sets theirs."
    >
      <NotificationsForm values={settings.notifications} />
    </SettingsShell>
  )
}
