import type { Conversation, MessageTemplate, QuickReply } from "../schema"

export const conversations: Conversation[] = [
  {
    id: "kabita-rai",
    guest: "Kabita Rai",
    channel: "messenger",
    phone: "+977 980-6129384",
    tag: "New enquiry",
    time: "17:44",
    waiting: "41 min",
    property: "Himalayan Retreat",
    state: "Waiting",
    reservationId: "HA-24833",
    messages: [
      { id: 1, from: "guest", text: "Namaste. We are two people from Dharan planning Christmas in Pokhara.", time: "Tue 18:03" },
      { id: 2, from: "team", author: "Booking assistant", text: "Namaste Kabita! Which dates are you thinking of? I can check rooms for you.", time: "Tue 18:03" },
      { id: 3, from: "guest", text: "24 to 26 December, 2 adults. Something not too expensive.", time: "17:39" },
      { id: 4, from: "guest", text: "Is the Standard Garden room free on 24 December?", time: "17:44" },
      { id: 5, from: "note", author: "Pooja Gurung", text: "She called the desk too. Wants ground floor for her mother. 109 is free.", time: "17:50" },
    ],
  },
  {
    id: "pramila-gurung",
    guest: "Pramila Gurung",
    channel: "whatsapp",
    phone: "+977 984-5520917",
    tag: "New enquiry",
    time: "17:27",
    waiting: "58 min",
    property: "Himalayan Retreat",
    state: "Waiting",
    messages: [
      { id: 1, from: "guest", text: "Is breakfast included for two people?", time: "17:27" },
    ],
  },
  {
    id: "emma-lindqvist",
    guest: "Emma Lindqvist",
    channel: "whatsapp",
    phone: "+46 70 418 22 65",
    tag: "Arriving today",
    time: "17:22",
    waiting: "1 h",
    property: "Himalayan Retreat",
    state: "Waiting",
    reservationId: "HA-24824",
    messages: [
      { id: 1, from: "guest", text: "We land at 18:40. Is a late check-in fine?", time: "17:22" },
    ],
  },
  {
    id: "rohan-mehta",
    guest: "Rohan Mehta",
    channel: "whatsapp",
    phone: "+91 98204 41573",
    tag: "Arriving 24 Dec",
    time: "16:58",
    waiting: "1 h",
    property: "Himalayan Retreat",
    state: "Waiting",
    reservationId: "HA-24831",
    messages: [
      { id: 1, from: "guest", text: "We need a baby cot in the room please.", time: "16:58" },
    ],
  },
  {
    id: "prakash-adhikari",
    guest: "Prakash Adhikari",
    channel: "whatsapp",
    phone: "+977 985-6021148",
    tag: "Arriving today",
    time: "16:20",
    waiting: null,
    property: "Himalayan Retreat",
    state: "Open",
    reservationId: "HA-24822",
    messages: [
      { id: 1, from: "team", author: "Automatic", text: "Namaste Prakash, your Family Suite is confirmed for 23 to 27 December. Check-in starts at 14:00.", time: "16:13" },
      { id: 2, from: "guest", text: "Thank you. We will reach around 7 PM.", time: "16:20" },
    ],
  },
  {
    id: "anita-gurung",
    guest: "Anita Gurung",
    channel: "whatsapp",
    phone: "+977 984-1523076",
    tag: "In house",
    time: "14:31",
    waiting: null,
    property: "Himalayan Retreat",
    state: "Open",
    reservationId: "HA-24817",
    messages: [
      { id: 1, from: "guest", text: "Could we get two more towels?", time: "14:26" },
      { id: 2, from: "team", author: "Sabin Karki", text: "Towels are on the way to 206.", time: "14:31" },
    ],
  },
  {
    id: "hugo-martin",
    guest: "Hugo Martin",
    channel: "whatsapp",
    phone: "+33 7 56 78 02 41",
    tag: "Arriving 28 Dec",
    time: "Yesterday",
    waiting: null,
    property: "Himalayan Retreat",
    state: "Closed",
    reservationId: "HA-24853",
    messages: [
      { id: 1, from: "guest", text: "Do you have parking?", time: "Yesterday" },
      { id: 2, from: "team", author: "Pooja Gurung", text: "Yes, parking is free for guests.", time: "Yesterday" },
    ],
  },
]

export const waitingElsewhere = [
  { guest: "Arjun Basnet", channel: "whatsapp", text: "Please arrange a taxi from the airport.", property: "Thamel Courtyard Hotel", propertyId: "thamel-courtyard", waiting: "2 h" },
  { guest: "Mei Tanaka", channel: "whatsapp", text: "Can we add a second jungle walk tomorrow?", property: "Rapti Riverside Resort", propertyId: "rapti-riverside", waiting: "3 h" },
  { guest: "Sushil Neupane", channel: "messenger", text: "Do you have parking for a jeep?", property: "Siddhartha Guest House", propertyId: "siddhartha-guest-house", waiting: "4 h" },
] as const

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
