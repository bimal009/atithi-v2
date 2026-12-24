export type PlanId = "starter" | "growth" | "pro"

export type Plan = {
  id: PlanId
  name: string
  description: string
  monthly: number
  yearly: number
  properties: number
  rooms: number
  extraProperty: number | null
  extraRooms: number
  aiReplies: number
  features: string[]
  recommended: boolean
}
