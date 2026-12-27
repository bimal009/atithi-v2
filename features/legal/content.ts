import { CONTACT, HOLD_HOURS } from "@/lib/constants"
import { TOPUP_MONTHS, TRIAL_DAYS } from "@/features/plans/api/plans"

import type { LegalSection } from "./components/legal-page"

const contact: LegalSection = {
  title: "Contact",
  text: [`Chautari Labs, Butwal, Lumbini Province, Nepal. Phone and WhatsApp ${CONTACT.phone}.`],
}

export const PRIVACY: LegalSection[] = [
  {
    title: "Who is responsible",
    text: [
      "Hi Atithi is made by Chautari Labs. For the account of a hotel owner or team member, we decide how the information is used.",
      "For guest information, the hotel decides. We only store and process it for the hotel. If you are a guest, ask the hotel first. We help the hotel answer you.",
    ],
  },
  {
    title: "What we collect",
    list: [
      "Account: name, email, password (stored as a hash), and the devices you are signed in on.",
      "Organization: hotel name, PAN, phone, email and address.",
      "Guests: name, phone, email, nationality, stays, payments recorded by the hotel, and staff notes.",
      "Messages: chats, photos and voice messages sent to a hotel on a channel it has connected.",
      "Subscription: the plan, payment method and payment reference. We never see your card, wallet or bank password.",
      "Use of the app: pages opened, buttons pressed, errors and device type.",
    ],
  },
  {
    title: "How we use it",
    list: [
      "To run bookings, invoices, the Inbox and the other parts of Hi Atithi.",
      "To send replies through the channel the guest used.",
      "To let the booking assistant answer guests, when the hotel has turned it on.",
      "To find and fix errors, and to keep accounts safe.",
    ],
    text: ["We do not sell personal information, and we do not use it for advertising."],
  },
  {
    title: "The booking assistant and AI",
    text: [
      "When a hotel turns on the assistant, a guest's messages from Messenger, Instagram and WhatsApp are sent to Meta to understand them and write a reply. Photos and voice messages are turned into text the same way. Text the hotel writes in Knowledge, and short search questions about it, are sent to Voyage AI.",
      "The assistant can make mistakes. A guest can ask for a person at any time.",
    ],
  },
  {
    title: "Google account information",
    text: [
      "A hotel can connect Gmail. We then read new emails in its inbox to show them in Hi Atithi, and send the replies its team writes. We do not send Gmail content to the booking assistant or any other AI, and we do not use it for advertising.",
      "Hi Atithi's use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.",
      "Disconnecting Gmail in Integrations ends our access. You can also remove it in your Google Account.",
    ],
  },
  {
    title: "Facebook, Instagram and WhatsApp information",
    text: [
      "When a hotel connects an account, we receive its messages, the sender's id and the name the sender allows us to see. We use them only to show and answer the conversation. Access tokens are encrypted.",
    ],
  },
  {
    title: "Companies that help us",
    list: [
      "Neon stores the database.",
      "ImageKit stores photos and voice messages.",
      "Meta provides the messaging channels and the AI model.",
      "Voyage AI makes Knowledge searchable.",
      "Google provides sign in and Gmail.",
      "PostHog measures use and errors. Words on the page are hidden before anything is sent.",
      "Our hosting provider runs the website.",
    ],
    text: ["These companies may process information outside Nepal."],
  },
  {
    title: "Cookies",
    text: [
      "We use cookies to keep you signed in and to connect accounts safely. PostHog uses a cookie or browser storage to count visits. You can clear or block them in your browser, but you cannot sign in without the first kind.",
    ],
  },
  {
    title: "How long we keep it",
    text: [
      "We keep information while the hotel's account is open. Disconnecting a channel removes its access, but saved conversations stay until the hotel asks us to delete them. Invoices and payment records may be kept for as long as tax law requires.",
    ],
  },
  {
    title: "Your choices and deleting your data",
    id: "delete",
    text: [
      `You can ask for a copy, a correction or deletion of your information. Send a WhatsApp message to ${CONTACT.phone} from the number on your account, or call us, and say which hotel or account it is about. We confirm who you are and reply within 30 days.`,
      "To remove information received from Facebook, Instagram, WhatsApp or Google, disconnect the account in Integrations and send us the same request.",
    ],
  },
  {
    title: "Security",
    text: [
      "Connections are encrypted, access tokens are encrypted in the database, and each team member sees only the properties they were given. No system is perfectly safe. If a breach affects you, we tell the hotel without delay.",
    ],
  },
  {
    title: "Children",
    text: ["Hi Atithi is for hotel businesses. It is not made for children, and nobody under 18 may open an account."],
  },
  { title: "Changes", text: ["If we change this policy in an important way, we tell account owners before it applies."] },
  contact,
]

export const TERMS: LegalSection[] = [
  {
    title: "Agreement",
    text: [
      "These terms are between you and Chautari Labs. By opening an account you accept them for yourself and for the business you represent, and confirm you are allowed to do so.",
    ],
  },
  {
    title: "What Hi Atithi does",
    text: [
      "Hi Atithi gives hotels a website, bookings, a front desk, an Inbox and a booking assistant. We are not a travel agent. The booking contract is between the hotel and the guest, and guests pay the hotel directly.",
    ],
  },
  {
    title: "Your account",
    list: [
      "Give correct business details and keep them up to date.",
      "Keep passwords secret. You are responsible for what your team does with its access.",
      "Tell us quickly if you think someone else has used your account.",
    ],
  },
  {
    title: "Your responsibilities to guests",
    list: [
      "Keep prices, rooms and policies correct, and honour the bookings you accept.",
      "Have permission to store guest information and to message guests.",
      "Follow the tax, licence and guest registration rules that apply to your hotel. Check invoices before you give them to a guest.",
    ],
  },
  {
    title: "The booking assistant",
    text: [
      `The assistant uses AI and can be wrong. It can hold a room for ${HOLD_HOURS} hours when you allow it. Check what it tells guests, keep Knowledge up to date, and turn it off if it does not suit you. You are responsible for the bookings and promises made in your hotel's name.`,
    ],
  },
  {
    title: "Other services",
    text: [
      "Messenger, Instagram, WhatsApp and Gmail belong to other companies and have their own rules. They can change, limit or stop their service, and we are not responsible for that.",
    ],
  },
  {
    title: "Do not",
    list: [
      "Send spam or messages people did not agree to receive.",
      "Upload unlawful content, or content you have no right to use.",
      "Try to break into the service, overload it, copy it or resell it without our agreement.",
    ],
  },
  {
    title: "Trial, plans and payment",
    text: [
      `A new account has a free trial of ${TRIAL_DAYS} days. Plans are paid in advance for 6 months or 1 year, and VAT is added. A plan starts when we have checked your payment, and it does not renew by itself. When a trial or plan ends, the account is locked until you pay. Your data is kept, but the assistant stops replying to guests.`,
      `Plan credits start again every month and unused ones do not move to the next. Credits you buy last ${TOPUP_MONTHS} months and work only while you have a plan. When credits run out, your team answers guests instead of the assistant.`,
      "Each plan has limits for properties, rooms, team members and credits. At a limit you cannot add more until you upgrade, but nothing you already have is removed. We can change prices for the next period, never for one you already paid for.",
      "The refund policy is part of these terms.",
    ],
  },
  {
    title: "Your content",
    text: [
      "Your hotel's information stays yours. You allow us to store, show and process it to run the service. Hi Atithi itself, its design and its code belong to Chautari Labs.",
    ],
  },
  {
    title: "Ending",
    text: [
      "You can stop at any time. We can pause or close an account that breaks these terms, does not pay, or puts others at risk. Where we can, we warn you first and give you time to take a copy of your data.",
    ],
  },
  {
    title: "Availability and liability",
    text: [
      "We work to keep Hi Atithi running and correct, but we cannot promise it never stops or has no errors. Keep your own record of important bookings.",
      "As far as the law allows, we are not responsible for lost profit or lost bookings, and our total responsibility is limited to what you paid us in the 12 months before the problem. Nothing here limits a responsibility that the law does not allow us to limit.",
    ],
  },
  {
    title: "Law",
    text: ["The laws of Nepal apply. We first try to solve a disagreement by talking. If that fails, the courts of Nepal decide."],
  },
  { title: "Changes", text: ["If we change these terms in an important way, we tell account owners before they apply."] },
  contact,
]

export const REFUND: LegalSection[] = [
  {
    title: "Try it first",
    text: [`Every new account has a free trial of ${TRIAL_DAYS} days with no payment details, so you can check that Hi Atithi suits your hotel before you pay.`],
  },
  {
    title: "Subscriptions are not refunded",
    text: ["Payments for a plan or for credits are final. We do not refund unused months, unused credits, or a plan you stop using early. Your plan keeps working until the date you paid for."],
  },
  {
    title: "When we do return money",
    list: ["You paid twice for the same plan.", "You paid more than the price, or the wrong amount was charged.", "You paid, but we rejected the payment and did not start a plan."],
  },
  {
    title: "How to ask",
    text: [
      `Send the payment reference to ${CONTACT.phone} on WhatsApp within 30 days of the payment. We check it and return the money to the account it came from, usually within 7 working days after we agree.`,
    ],
  },
  { title: "Your legal rights", text: ["This policy does not take away any right the law gives you."] },
  {
    title: "Hotel bookings",
    text: ["A room or venue booking is paid to the hotel, not to us. Ask the hotel about cancelling and refunds. Its own policy applies."],
  },
  contact,
]
