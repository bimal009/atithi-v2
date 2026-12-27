export const TODAY = "2026-12-23";

export const PAGE_SIZE = 10;

export const SERVICE_CHARGE_RATE = 0.1;
export const VAT_RATE = 0.13;

// How long the assistant keeps a room for a guest who has not paid.
export const HOLD_HOURS = 2;

export const CHANNELS = {
  direct: { name: "Direct website", icon: null },
  whatsapp: { name: "WhatsApp", icon: "/brands/whatsapp.svg" },
  messenger: { name: "Messenger", icon: "/brands/messenger.svg" },
  instagram: { name: "Instagram", icon: "/brands/instagram.svg" },
  gmail: { name: "Gmail", icon: null },
} as const;

export type Channel = keyof typeof CHANNELS;

export const CONTACT = {
  phone: "+977 976-8854060",
  whatsapp: "https://wa.me/9779768854060",
};

export const API_BASE_PATH = "/api/v1";

export const AUTH_BASE_PATH = `${API_BASE_PATH}/auth`;

export const MAX_IMAGE_MB = 5;
export const MAX_ROOM_IMAGES = 10;
export const MAX_VENUE_IMAGES = 10;
