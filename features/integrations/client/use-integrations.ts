import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"

import {
  createApiKey,
  createWebhook,
  deleteApiKey,
  disconnectIntegration,
  getApiKeys,
  getConnections,
  getWebhooks,
  subscribeFacebookPage,
} from "../api/integrations"

export function useConnections(propertyId: string) {
  return useQuery({
    queryKey: ["integrations", propertyId, "connections"],
    queryFn: () => getConnections(propertyId),
  })
}

export function useDisconnect() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: disconnectIntegration,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["integrations"] }),
  })
}

export function useSubscribePage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: subscribeFacebookPage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["integrations"] })
      toast.add({ title: "Page subscribed to messages", type: "success" })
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
