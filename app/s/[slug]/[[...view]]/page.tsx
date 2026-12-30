import { Suspense } from "react"
import type { Metadata } from "next"
import { eq } from "drizzle-orm"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import { connection } from "next/server"

import { SitePreview } from "@/features/website/components/site-preview"
import { defaultWebsiteContent } from "@/features/website/schema"
import { db } from "@/lib/db/db"
import { room } from "@/lib/db/schema"
import { currentPlan, currentSubscription } from "@/lib/plan"

export async function generateMetadata({ params }: PageProps<"/s/[slug]/[[...view]]">): Promise<Metadata> {
  const { slug, view } = await params
  if (view?.[0] === "demo") return { title: { absolute: "Demo hotel website" }, robots: { index: false } }
  await connection()
  const property = await db.query.property.findFirst({ where: slug.includes(".") ? { customDomain: slug } : { slug } })
  const website = property && (await db.query.website.findFirst({ where: { propertyId: property.id } }))
  if (!property || !website?.publishedAt) return {}

  return {
    title: { absolute: website.seo?.title ?? property.name },
    description: website.seo?.description ?? property.description,
    robots: { index: website.seo?.indexed ?? true },
  }
}

export default function Page({ params }: PageProps<"/s/[slug]/[[...view]]">) {
  return (
    <Suspense>
      {params.then(({ slug, view }) => (
        <Site slug={slug} view={view?.join("/")} />
      ))}
    </Suspense>
  )
}

// The public hotel website and its other pages, open to anyone once published.
async function Site({ slug, view }: { slug: string; view?: string }) {
  const [first, ...rest] = view?.split("/") ?? []
  const demo = first === "demo"
  const name = (demo ? rest.join("/") : view) || "home"
  const current = (["home", "gallery", "about", "contact"] as const).find((item) => item === name)
  // "/home" is not an address of its own.
  if (!current || view?.endsWith("home")) notFound()
  if (demo) {
    await connection()
    return <Demo base={`/s/${slug}/demo`} view={current} />
  }
  // The search bar shows today's date, so this is rendered for each visit.
  await connection()

  const property = await db.query.property.findFirst({
    where: slug.includes(".") ? { customDomain: slug } : { slug },
    with: { cover: true, organization: { with: { subscriptions: currentSubscription() } } },
  })
  // The website closes with the rest of the product when the trial or plan ends.
  if (!property?.organization || !currentPlan(property.organization)) notFound()
  const website = await db.query.website.findFirst({ where: { propertyId: property.id } })
  if (!website?.publishedAt) notFound()

  const content =
    (await db.query.websiteContent.findFirst({ where: { propertyId: property.id } })) ??
    defaultWebsiteContent(property)
  const imageIds = [content.brand.logoId, content.hero.imageId, content.about.imageId, ...content.gallery.sections.flatMap((section) => section.imageIds)].filter(
    (id): id is string => !!id
  )
  const images = await db.query.file.findMany({
    where: { id: { in: imageIds }, organizationId: property.organizationId },
    columns: { id: true, url: true },
  })
  const roomTypes = await db.query.roomType.findMany({
    where: { propertyId: property.id },
    with: { images: { with: { file: true }, orderBy: { position: "asc" } } },
    orderBy: { createdAt: "asc" },
  })

  // On its own domain or subdomain the site is at the root, not under /s.
  const host = (await headers()).get("host")?.split(":")[0].replace(/^www\./, "")
  const appHost = new URL(process.env.BETTER_AUTH_URL!).hostname.replace(/^www\./, "")
  const ownHost = host === property.customDomain || host === `${property.slug}.${appHost}`

  const venues = await db.query.venue.findMany({
    where: { propertyId: property.id },
    with: { images: { with: { file: true }, orderBy: { position: "asc" } } },
    orderBy: { createdAt: "asc" },
  })

  const [settings, totalRooms] = await Promise.all([
    db.query.propertySettings.findFirst({ where: { propertyId: property.id }, columns: { stay: true, policies: true } }),
    db.$count(room, eq(room.propertyId, property.id)),
  ])

  return (
    <SitePreview
      content={content}
      property={property}
      roomTypes={roomTypes}
      venues={venues}
      totalRooms={totalRooms}
      stay={settings?.stay}
      policies={settings?.policies}
      today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())}
      images={images}
      base={ownHost ? "" : `/s/${property.slug}`}
      view={current}
    />
  )
}

// The template filled with a made-up hotel, to show what a finished site looks like.
function Demo({ base, view }: { base: string; view: "home" | "gallery" | "about" | "contact" }) {
  const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80`
  const rooms = [
    ["Deluxe Lake View", "1611892440504-42a792e24d32", 9800],
    ["Twin Mountain View", "1631049307264-da0ec9d70304", 7200],
    ["Family Suite", "1578683010236-d716f9a3f461", 16500],
  ] as const
  const venues = [
    ["Lakeside Hall", "A bright hall for weddings and bratabandha, with its own kitchen.", 250, 1200, "1519167758481-83f550bb49b3"],
    ["Rooftop Terrace", "Open-air space for dinners and small parties.", 60, 900, "1414235077428-338989a2e8c0"],
  ] as const
  const sections = [
    { name: "Rooms", imageIds: ["1582719478250-c89cae4dc85b", "1590490360182-c33d57733427", "1618773928121-c32242e63f39", "1611892440504-42a792e24d32"] },
    { name: "Surroundings", imageIds: ["1544735716-392fe2489ffa", "1571896349842-33c89424de2d", "1506905925346-21bda4d32df4", "1517248135467-4c7edcad34c4"] },
  ]
  const content = defaultWebsiteContent({ name: "Himalayan Retreat", description: null, province: "Gandaki" })

  return (
    <>
      <SitePreview
        content={{
          ...content,
          hero: { heading: "Wake up beside Phewa lake", text: "Quiet rooms and home cooked food, a short walk from the water.", imageId: null },
          about: {
            visible: true,
            heading: "A comfortable stay",
            subheading: "In the heart of Pokhara",
            text: "A family run hotel on Lakeside with mountain views from the upper floors.",
            imageId: null,
            years: 12,
            highlights: [
              { title: "Home cooked food", text: "Breakfast from our own kitchen." },
              { title: "Airport pickup", text: "We meet you at Pokhara airport." },
            ],
          },
          rooms: { ...content.rooms, text: "Every room has hot water and Wi-Fi." },
          gallery: { ...content.gallery, sections },
          reviews: {
            ...content.reviews,
            items: [
              { quote: "Calm, clean and very kind people.", name: "Kabita Rai", from: "Sample review" },
              { quote: "The terrace dinner was the best part of our trip.", name: "Suman Thapa", from: "Sample review" },
              { quote: "We could see the mountains from our bed.", name: "Asha Gurung", from: "Sample review" },
            ],
          },
          social: { facebook: "https://facebook.com", instagram: "https://instagram.com", tiktok: "https://tiktok.com" },
          info: { ...content.info, items: [{ title: "Is breakfast included?", text: "Yes, from 7 to 10 in the morning." }] },
          closing: { visible: true, heading: "Book your stay", text: "Send us your dates and we will hold a room." },
        }}
        property={{
          name: "Himalayan Retreat",
          cover: { url: photo("1566073771259-6a8506099945") },
          address: "Lakeside, Pokhara",
          // Not a real number, so a booking message from the demo reaches nobody.
          phone: "0000000000",
          email: "stay@example.com",
          amenities: ["Free Wi-Fi in common areas", "Free parking", "Airport pickup", "Restaurant", "Room service", "24 hour front desk", "Laundry", "Luggage storage"],
        }}
        roomTypes={rooms.map(([name, image, basePrice]) => ({
          id: image,
          name,
          sizeSqM: 28,
          maxGuests: 4,
          basePrice,
          images: [{ file: { url: photo(image) } }],
        }))}
        venues={venues.map(([name, description, capacity, price, image]) => ({
          id: image,
          name,
          description,
          capacity,
          price,
          priceUnit: "Per plate",
          images: [{ file: { url: photo(image) } }],
        }))}
        totalRooms={18}
        stay={{ checkIn: "14:00", checkOut: "12:00" }}
        policies={{ cancellation: "Flexible", noShow: "First night", houseRules: "No smoking indoors.\nQuiet hours from 10 pm." }}
        today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())}
        images={sections.flatMap((section) => section.imageIds).map((id) => ({ id, url: photo(id) }))}
        base={base}
        view={view}
      />
      <p className="fixed bottom-4 left-4 z-30 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white">Demo with sample content</p>
    </>
  )
}
