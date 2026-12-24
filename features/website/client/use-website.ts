import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  changeTemplate,
  getDomains,
  getGallery,
  getWebsite,
  publishWebsite,
  saveBookingEngine,
  saveContent,
  saveSeo,
} from "../api/website"

export function useWebsite() {
  return useQuery({ queryKey: ["website"], queryFn: getWebsite })
}

export function useGallery() {
  return useQuery({ queryKey: ["website", "gallery"], queryFn: getGallery })
}

export function useDomains() {
  return useQuery({ queryKey: ["website", "domains"], queryFn: getDomains })
}

export function useSaveContent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveContent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website"] }),
  })
}

export function usePublishWebsite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: publishWebsite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website"] }),
  })
}

export function useChangeTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: changeTemplate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website"] }),
  })
}

export function useSaveBookingEngine() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveBookingEngine,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website"] }),
  })
}

export function useSaveSeo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSeo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website"] }),
  })
}
