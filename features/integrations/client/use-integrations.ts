import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { toast } from "@/components/ui/toast"

import {
  connectWhatsapp,
  disconnectIntegration,
  getConnections,
  subscribeFacebookPage,
} from "../api/integrations"
import type { ConnectWhatsapp } from "../schema"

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

export function useConnectWhatsapp(propertyId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ConnectWhatsapp) => connectWhatsapp(propertyId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["integrations"] })
      toast.add({ title: "WhatsApp connected", type: "success" })
    },
  })
}
