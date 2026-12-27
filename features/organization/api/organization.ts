import { api } from "@/lib/api/client"
import { authClient } from "@/lib/auth"

import type { CreateOrganization, UpdateOrganization } from "../schema"

export async function getOrganization() {
  const res = await api.organization.$get()
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function createOrganization(values: CreateOrganization) {
  const res = await api.organization.$post({ json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function updateOrganization(values: UpdateOrganization) {
  const res = await api.organization.$patch({ json: values })
  const body = await res.json()
  if (!body.success) throw new Error(body.message)
  return body.data
}

export async function getSessions() {
  const [current, list] = await Promise.all([authClient.getSession(), authClient.listSessions()])
  if (list.error) throw new Error(list.error.message || "Could not load your sessions")

  return list.data
    .map((session) => ({ ...session, current: session.token === current.data?.session.token }))
    .sort((a, b) => Number(b.current) - Number(a.current))
}

export async function endSession(token: string) {
  const { error } = await authClient.revokeSession({ token })
  if (error) throw new Error(error.message || "Something went wrong. Try again.")
}
