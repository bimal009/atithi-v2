export type PlanId = "starter" | "growth" | "pro"

export type BillingPeriod = "halfYearly" | "yearly"

export type Plan = {
  id: PlanId
  name: string
  description: string
  halfYearly: number
  yearly: number
  properties: number
  rooms: number
  members: number
  extraProperty: Record<BillingPeriod, number> | null
  extraRooms: number
  extraMembers: number
  credits: number
  features: string[]
  recommended: boolean
}
