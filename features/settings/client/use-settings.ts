import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"

import { getSettings, saveSettings } from "../api/settings"

export function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: getSettings })
}

export function useSaveSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] })
      toast.add({ title: "Settings saved", type: "success" })
    },
  })
}
