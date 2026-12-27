import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"

import { getSettings, saveSettings } from "../api/settings"
import type { Settings } from "../schema"

export function useSettings(propertyId: string) {
  return useQuery({ queryKey: ["settings", propertyId], queryFn: () => getSettings(propertyId) })
}

export function useSaveSettings(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: Partial<Settings>) => saveSettings(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", propertyId] })
      // The general tab also edits the property's name and contacts.
      queryClient.invalidateQueries({ queryKey: ["property"] })
      toast.add({ title: "Settings saved", type: "success" })
    },
  })
}
