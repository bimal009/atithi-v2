import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  getAssistant,
  getAutomation,
  getAutomations,
  saveAssistant,
  saveAutomation,
  setAutomationStatus,
} from "../api/automation"
import type { Automation, AutomationFormValues } from "../schema"

export function useAutomations() {
  return useQuery({ queryKey: ["automations"], queryFn: getAutomations })
}

export function useAutomation(automationId: string) {
  return useQuery({
    queryKey: ["automations", automationId],
    queryFn: () => getAutomation(automationId),
  })
}

export function useSaveAutomation(automationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: AutomationFormValues) => saveAutomation(automationId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["automations"] }),
  })
}

export function useSetAutomationStatus(automationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: Automation["status"]) => setAutomationStatus(automationId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["automations"] }),
  })
}

export function useAssistant() {
  return useQuery({ queryKey: ["assistant"], queryFn: getAssistant })
}

export function useSaveAssistant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveAssistant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assistant"] }),
  })
}
