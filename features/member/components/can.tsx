"use client"

import { useParams } from "next/navigation"

import { useMe } from "../client/use-member"
import { can, type Part } from "../permissions"

// Shows its children only to people who may change this part of the property. The API checks it too.
export function Can({ part, children }: { part: Part; children: React.ReactNode }) {
  const { propertyId = "" } = useParams<{ propertyId?: string }>()
  const { data: me } = useMe()

  return me && can(me, propertyId, part, "edit") ? children : null
}
