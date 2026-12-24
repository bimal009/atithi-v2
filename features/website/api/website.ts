import { delay } from "@/lib/delay"

import type {
  BookingEngineValues,
  SeoValues,
  WebsiteFormValues,
  WebsiteTemplate,
} from "../schema"

export const websiteTemplates: WebsiteTemplate[] = [
  { id: "haven", name: "Haven", description: "Full-width photo, calm layout. Suits resorts." },
  { id: "courtyard", name: "Courtyard", description: "Story-led, good for heritage hotels." },
  { id: "riverbank", name: "Riverbank", description: "Large room cards and activities." },
  { id: "lodge", name: "Lodge", description: "Single page, quick to finish." },
]

const website = {
  domain: "himalayanretreat.com.np",
  template: "haven",
  lastPublished: "21 December by Sarita Poudel",
  changes: ["Hero photo replaced", "New Year prices on room cards", "Phone number in footer"],
  content: {
    theme: "forest",
    menu: {
      items: [
        { label: "Rooms" },
        { label: "Restaurant" },
        { label: "Things to do" },
        { label: "Contact" },
      ],
      button: "Book now",
    },
    hero: {
      heading: "Wake up to Machhapuchhre",
      text: "Lakeside rooms, a quiet garden and Nepali cooking, five minutes from Phewa Lake.",
    },
    rooms: { visible: true, heading: "Rooms", showPrice: true },
    about: {
      visible: true,
      heading: "Run by a family from Pokhara",
      text: "We opened with nine rooms in 2011. Today there are 42, and the kitchen still cooks from the same garden.",
    },
  } as WebsiteFormValues,
  bookingEngine: {
    arrivalTime: true,
    idNumber: false,
    prices: "Total with tax",
    secondCurrency: "USD, for guidance",
    discount: 5,
  } as BookingEngineValues,
  seo: {
    title: "Himalayan Retreat, lakeside resort in Pokhara with pool",
    description:
      "42 rooms facing the Annapurna range, five minutes from Phewa Lake. Garden, pool and Nepali kitchen. Book direct for the best price.",
    indexed: true,
    hotelData: true,
  } as SeoValues,
  visits: [
    { label: "Searched", value: 1038, text: "1,038" },
    { label: "Started", value: 214, text: "214" },
    { label: "Booked", value: 87, text: "87" },
  ],
}

export const getWebsite = () => delay({ ...website })

export function saveContent(content: WebsiteFormValues) {
  website.content = content
  if (!website.changes.includes("Page content edited")) {
    website.changes = [...website.changes, "Page content edited"]
  }
  return delay(content)
}

export function publishWebsite() {
  website.changes = []
  website.lastPublished = "23 December by Bimal Pandey"
  return delay(website.domain)
}

export function changeTemplate(template: string) {
  website.template = template
  return delay(template)
}

export function saveBookingEngine(values: BookingEngineValues) {
  website.bookingEngine = values
  return delay(values)
}

export function saveSeo(values: SeoValues) {
  website.seo = values
  return delay(values)
}

export const getGallery = () =>
  delay([
    { id: "himalayan", src: "/images/himalayan.jpg", title: "Garden and pool", album: "Outside" },
    { id: "deluxe", src: "/images/deluxe.jpg", title: "Deluxe Lake View", album: "Rooms" },
    { id: "suite", src: "/images/suite.jpg", title: "Family Suite", album: "Rooms" },
    { id: "twin", src: "/images/twin.jpg", title: "Twin Mountain View", album: "Rooms" },
    { id: "standard", src: "/images/standard.jpg", title: "Standard Garden", album: "Rooms" },
    { id: "heritage", src: "/images/heritage.jpg", title: "Reading corner room", album: "Rooms" },
  ])

export const getDomains = () =>
  delay({
    domains: [
      { name: "himalayanretreat.com.np", note: "Main address. The certificate renews on its own.", status: "Live" as const },
      { name: "www.himalayanretreat.com.np", note: "Sends visitors to the main address.", status: "Live" as const },
      { name: "himalayanretreat.hiatithi.com", note: "Free address. Always works as a backup.", status: "Active" as const },
    ],
    records: [
      { type: "A", name: "@", value: "203.0.113.24" },
      { type: "CNAME", name: "www", value: "sites.hiatithi.com" },
    ],
  })
