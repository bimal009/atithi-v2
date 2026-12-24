// The sample data is fixed to this day, so every screen tells the same story.
export const TODAY = "2026-12-23"

export const PAGE_SIZE = 10

export const CHANNELS = {
  direct: { name: "Direct website", icon: null },
  whatsapp: { name: "WhatsApp", icon: "/brands/whatsapp.svg" },
  messenger: { name: "Messenger", icon: "/brands/messenger.svg" },
  instagram: { name: "Instagram", icon: "/brands/instagram.svg" },
} as const

export type Channel = keyof typeof CHANNELS

export const CONTACT = {
  phone: "+977 976-8854060",
  whatsapp: "https://wa.me/9779768854060",
}
