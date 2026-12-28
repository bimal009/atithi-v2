import type { InferResponseType } from "hono/client";

import { api } from "@/lib/api/client";
import { authClient } from "@/lib/auth";

import type { CreateMember, UpdateMember } from "../schema";

export type Member = Extract<
  InferResponseType<typeof api.member.$get>,
  { success: true }
>["data"][number];

export async function getMembers(query: NonNullable<Parameters<typeof api.member.$get>[0]>["query"] = {}) {
  const res = await api.member.$get({ query });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return { items: body.data, total: body.meta.total };
}

export async function createMember(values: CreateMember) {
  const res = await api.member.$post({ json: values });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function updateMember(memberId: string, values: UpdateMember) {
  const res = await api.member[":memberId"].$patch({
    param: { memberId },
    json: values,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function deleteMember(memberId: string) {
  const res = await api.member[":memberId"].$delete({ param: { memberId } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getMe() {
  const res = await api.member.me.$get();
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

export async function getInvite(token: string) {
  const res = await api.member.invite[":token"].$get({ param: { token } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}

// Sets the invited person's first password and logs them in.
export async function claimInvite({ token, password }: { token: string; password: string }) {
  const res = await api.member.invite[":token"].claim.$post({ param: { token }, json: { password } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  const { error } = await authClient.signIn.email({ email: body.data.email, password });
  if (error) throw new Error(error.message || "Your password is saved. Log in to continue.");
  return body.data;
}

export async function acceptInvite(token: string) {
  const res = await api.member.invite[":token"].$post({ param: { token } });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  return body.data;
}
