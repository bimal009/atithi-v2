import type { MessageTemplate, QuickReply } from "../schema"

export const templates: MessageTemplate[] = [
  { id: "booking-confirmed", name: "Booking confirmed", channels: "WhatsApp, email", used: 184, updated: "2026-12-18", text: "Namaste {guest_name}, your {room_type} is confirmed from {check_in} to {check_out}. Reply here if you need a pickup." },
  { id: "arrival-details", name: "Arrival details", channels: "WhatsApp, email", used: 131, updated: "2026-12-18", text: "Namaste {guest_name}, we are ready for you tomorrow.\n\nCheck-in starts at {check_in_time}. We are on Lakeside Marg, 10 minutes by taxi from the bus park.\n\nMap: {map_link}" },
  { id: "balance-reminder", name: "Balance reminder", channels: "WhatsApp, email", used: 46, updated: "2026-12-02", text: "Namaste {guest_name}, NPR {balance_due} is left to pay for your stay. You can pay at the front desk." },
  { id: "thank-you", name: "Thank you and review", channels: "WhatsApp, email", used: 97, updated: "2026-11-24", text: "Thank you for staying with us, {guest_name}. A short review helps other travellers find us: {review_link}" },
]

export const quickReplies: QuickReply[] = [
  { shortcut: "/wifi", text: "The Wi-Fi password is on the card in your room.", used: 41 },
  { shortcut: "/parking", text: "Parking is free. We have space for 14 cars and a covered area for motorbikes.", used: 33 },
  { shortcut: "/breakfast", text: "Breakfast is from 7:00 to 10:00 in the garden room. It costs NPR 700 per person if not in your plan.", used: 58 },
  { shortcut: "/early", text: "Check-in starts at 14:00. You can leave your bags with us and use the garden before that.", used: 27 },
  { shortcut: "/airport", text: "Pokhara International Airport is 20 minutes away. We can send a car for NPR 1,200.", used: 22 },
  { shortcut: "/cancel", text: "You can cancel free of charge until 48 hours before check-in.", used: 16 },
]
