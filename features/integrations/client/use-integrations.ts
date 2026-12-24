import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"

import {
  createApiKey,
  createWebhook,
  deleteApiKey,
  getApiKeys,
  getIntegration,
  getIntegrations,
  getWebhooks,
  saveIntegration,
} from "../api/integrations"

export function useIntegrations() {
  return useQuery({ queryKey: ["integrations"], queryFn: getIntegrations })
}

export function useIntegration(integrationId: string) {
  return useQuery({
    queryKey: ["integrations", integrationId],
    queryFn: () => getIntegration(integrationId),
  })
}

export function useSaveIntegration(integrationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: object) => saveIntegration(integrationId, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["integrations"] })
      toast.add({ title: "Settings saved", type: "success" })
    },
  })
}

export function useApiKeys() {
  return useQuery({ queryKey: ["api-keys"], queryFn: getApiKeys })
}

export function useCreateApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createApiKey,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
  })
}

export function useDeleteApiKey() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteApiKey,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
  })
}

export function useWebhooks() {
  return useQuery({ queryKey: ["webhooks"], queryFn: getWebhooks })
}

export function useCreateWebhook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createWebhook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["webhooks"] }),
  })
}
