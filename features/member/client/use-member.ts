import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { acceptInvite, claimInvite, createMember, deleteMember, getInvite, getMe, getMembers, updateMember } from "../api/member";
import type { UpdateMember } from "../schema";

// Who is signed in, and what they may do.
export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: getMe });
}

export function useInvite(token: string) {
  return useQuery({ queryKey: ["invite", token], queryFn: () => getInvite(token), throwOnError: false, retry: false });
}

export function useAcceptInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: acceptInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useClaimInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: claimInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useMemberPage(query: Parameters<typeof getMembers>[0]) {
  return useQuery({
    queryKey: ["members", query],
    queryFn: () => getMembers(query),
    placeholderData: keepPreviousData,
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ memberId, values }: { memberId: string; values: UpdateMember }) =>
      updateMember(memberId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members"] }),
  });
}
