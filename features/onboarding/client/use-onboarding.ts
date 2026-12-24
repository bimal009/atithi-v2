import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getOnboarding, saveOnboardingStep } from "../api/onboarding"

export function useOnboarding() {
  return useQuery({ queryKey: ["onboarding"], queryFn: getOnboarding })
}

export function useSaveStep(nextHref: string) {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveOnboardingStep,
    onSuccess: (data) => {
      queryClient.setQueryData(["onboarding"], data)
      router.push(nextHref)
    },
  })
}
