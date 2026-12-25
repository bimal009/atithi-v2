import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createMember, deleteMember, getMembers, updateMember } from "../api/member";
import type { UpdateMember } from "../schema";

export function useMembers() {
  return useQuery({ queryKey: ["members"], queryFn: getMembers });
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
