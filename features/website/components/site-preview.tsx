import Image from "next/image"
import { Playfair_Display } from "next/font/google"
import { ArrowUpRightIcon, CheckIcon, MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon, PlusIcon } from "lucide-react"
import { siFacebook, siInstagram, siTiktok, siWhatsapp } from "simple-icons"

import { PROPERTY_AMENITIES } from "@/lib/amenities"
import { formatNpr } from "@/lib/format"
import { cn } from "@/lib/utils"

import type { WebsiteFormValues } from "../schema"
import { BookingRequest } from "./booking-request"
import { Enter, HeroBackdrop, Reveal, SiteMotion } from "./site-motion"

const display = Playfair_Display({ subsets: ["latin"] })

// Black or white, whichever reads better on the colour.
function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff"
}

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium whitespace-nowrap transition active:scale-[0.98]"
const heading = cn(display.className, "text-4xl leading-[1.1] text-balance @3xl:text-5xl")
// A warm wash of the hotel's main colour, for every other section.
const tint = "bg-[color-mix(in_oklab,var(--primary)_6%,var(--background))]"
// Frosted glass, solid for visitors who turn transparency off.
const glass =
  "border border-white/35 bg-background/75 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_30px_60px_-30px_rgb(0_0_0/0.45)] backdrop-blur-2xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-background"
const column = "mx-auto max-w-7xl px-5 @3xl:px-8"
const section = cn(column, "scroll-mt-24 py-10 @3xl:py-16")
// A filled area stays inside the column, so every edge on the page lines up.
const panel = "relative isolate overflow-clip rounded-3xl"

// The hotel website. Its four colours come from the saved content.
// Container queries let the same markup show the desktop and the phone layout.
export function SitePreview({
  content,
  property: saved,
  roomTypes,
  venues: allVenues = [],
  totalRooms,
  stay,
  policies,
  today,
  images,
  base,
  view = "home",
}: {
  content: WebsiteFormValues
  property: { name: string; cover: { url: string } | null; address: string; phone: string; email: string; amenities: string[] }
  totalRooms: number
  stay?: { checkIn: string; checkOut: string } | null
  policies?: { cancellation: string; noShow: string; houseRules: string } | null
  today: string
  roomTypes: {
    id: string
    name: string
    sizeSqM: number
    maxGuests: number
    basePrice: number
    images: { file: { url: string } }[]
  }[]
  venues?: {
    id: string
    name: string
    description: string
    capacity: number
    price: number
    priceUnit: string
    images: { file: { url: string } }[]
  }[]
  // Urls of the photos the content points to.
  images: { id: string; url: string }[]
  // The address of the site. A preview has none, so it has no gallery page to link to.
  base?: string
  view?: "home" | "gallery" | "about" | "contact"
}) {
  const { colors, menu, hero, about, rooms, amenities, gallery, reviews, info, closing, contact } = content
  // What the website editor has wins over the property's own details.
  const property = {
    ...saved,
    phone: contact.phone || saved.phone,
    email: contact.email || saved.email,
    address: contact.address || saved.address,
  }
  const chat = (contact.whatsapp || property.phone).replace(/\D/g, "")
  // Ten digits or fewer is a Nepali number without its country code.
  const whatsapp = chat ? `https://wa.me/${chat.length > 10 ? chat : `977${chat}`}` : ""
  const social = [
    { name: "Instagram", icon: siInstagram, href: content.social.instagram },
    { name: "Facebook", icon: siFacebook, href: content.social.facebook },
    { name: "WhatsApp", icon: siWhatsapp, href: whatsapp },
    { name: "TikTok", icon: siTiktok, href: content.social.tiktok },
  ].filter((item) => item.href)
  const urls = new Map(images.map((image) => [image.id, image.url]))
  // Without a logo the name always shows.
  const logo = content.brand.show === "name" ? undefined : urls.get(content.brand.logoId ?? "")
  const named = !logo || content.brand.show === "both"
  const theme = {
    "--background": colors.background,
    "--foreground": colors.text,
    "--primary": colors.primary,
    "--primary-foreground": readableOn(colors.primary),
    "--secondary": colors.secondary,
    "--secondary-foreground": readableOn(colors.secondary),
    "--popover": colors.background,
    "--popover-foreground": colors.text,
    "--accent": colors.secondary,
    "--accent-foreground": readableOn(colors.secondary),
    "--muted": colors.secondary,
  } as React.CSSProperties

  const venues = content.venues.visible ? allVenues : []
  const cover = property.cover?.url ?? "/no-photo.svg"
  const own = gallery.sections
    .map(({ name, imageIds }) => ({ name, photos: imageIds.flatMap((id) => urls.get(id) ?? []) }))
    .filter((item) => item.photos.length > 0)
  // Until the hotel makes its own sections, the room photos are the gallery.
  const roomPhotos = roomTypes.flatMap((type) => type.images.map((image) => image.file.url))
  const venuePhotos = venues.flatMap((venue) => venue.images.map((image) => image.file.url))
  const albums = own.length
    ? own
    : [
        { name: "Rooms", photos: roomPhotos },
        { name: "Halls", photos: venuePhotos },
      ].filter((album) => album.photos.length > 0)
  const hasGallery = gallery.visible && albums.length > 0
  const highlights = albums.flatMap((album) => album.photos.slice(0, 2)).slice(0, 5)

  const home = view === "home" ? "" : base || "/"
  const galleryHref = base === undefined ? undefined : `${base}/gallery`
  // A menu item goes to the part of the page its label names.
  const targets: Record<string, string | undefined> = {
    about: about.visible ? (base === undefined ? "#about" : `${base}/about`) : undefined,
    rooms: rooms.visible ? `${home}#rooms` : undefined,
    reviews: reviews.visible && reviews.items.length ? `${home}#reviews` : undefined,
    gallery: hasGallery ? galleryHref : undefined,
    venues: venues.length ? `${home}#venues` : undefined,
    contact: base === undefined ? "#contact" : `${base}/contact`,
  }
  const links = menu.items.map((item) => ({ label: item.label, href: targets[item.label.trim().toLowerCase()] ?? targets.contact }))
  if (about.visible && !menu.items.some((item) => item.label.trim().toLowerCase() === "about")) {
    links.splice(Math.max(links.length - 1, 0), 0, { label: "About", href: targets.about })
  }
  if (venues.length && !menu.items.some((item) => item.label.trim().toLowerCase() === "venues")) {
    links.splice(Math.max(links.length - 1, 0), 0, { label: "Venues", href: `${home}#venues` })
  }
  if (hasGallery && !menu.items.some((item) => item.label.trim().toLowerCase() === "gallery")) {
    links.splice(Math.max(links.length - 1, 0), 0, { label: gallery.heading, href: galleryHref ?? "#gallery" })
  }

  const intro = hero.text.trim() === hero.heading.trim() ? "" : hero.text
  const photo = (index: number) => [...albums.flatMap((album) => album.photos), ...roomPhotos, cover][index] ?? cover
  const figures = [
    ...(about.years ? [[`${about.years}+`, "Years of hosting"]] : []),
    ...(totalRooms ? [[String(totalRooms), "Rooms"]] : []),
    ...(roomTypes.length ? [[String(roomTypes.length), "Room types"]] : []),
    ...(venues.length ? [[String(Math.max(...venues.map((venue) => venue.capacity))), "Guests in our hall"]] : []),
  ].slice(0, 3)
  const know = [
    ...(stay ? [["Check-in and check-out", `Check in from ${stay.checkIn}. Check out by ${stay.checkOut}.`]] : []),
    ...(policies ? [["Cancelling a booking", `${policies.cancellation} cancellation. A no-show is charged: ${policies.noShow.toLowerCase()}.`]] : []),
    ...(policies?.houseRules ? [["House rules", policies.houseRules]] : []),
    ["Getting here", `${property.name} is at ${property.address}.`],
    ...info.items.map((item) => [item.title, item.text]),
  ]
  const request = {
    property: { name: property.name, whatsapp, email: property.email },
    rooms: roomTypes.map((type) => type.name),
    button: menu.button,
    today,
    theme,
  }
  const phone = !property.phone || property.phone.startsWith("+") ? property.phone : `+977 ${property.phone}`

  const place = encodeURIComponent(contact.map || `${property.name}, ${property.address}`)
  const ways = [
    ...(phone ? [{ icon: PhoneIcon, label: "Call us", value: phone, href: `tel:${phone.replace(/\s/g, "")}` }] : []),
    ...(whatsapp ? [{ icon: MessageCircleIcon, label: "WhatsApp", value: "Send a message", href: whatsapp }] : []),
    ...(property.email ? [{ icon: MailIcon, label: "Email", value: property.email, href: `mailto:${property.email}` }] : []),
    { icon: MapPinIcon, label: "Address", value: property.address, href: `https://www.google.com/maps/search/?api=1&query=${place}` },
  ]

  const story = about.visible && (
    <>
      <section className={section}>
        <h2 className={heading}>{about.heading}</h2>
        {about.text && about.text !== property.name && <p className="mt-3 max-w-[65ch] leading-relaxed text-foreground/75">{about.text}</p>}
        <div className="mt-8 grid grid-cols-2 gap-4 @3xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Reveal key={index} delay={index * 0.12} lift className="overflow-clip rounded-3xl">
              <Image src={photo(index)} alt="" width={700} height={900} className="site-photo aspect-3/4 w-full object-cover" />
            </Reveal>
          ))}
        </div>
      </section>

      <section id="about" className={section}>
        <div className={cn(panel, "grid @3xl:grid-cols-2", tint)}>
          <Image src={urls.get(about.imageId ?? "") ?? photo(4)} alt="" width={1100} height={1100} className="h-full min-h-72 w-full object-cover" />
          <div className="flex flex-col justify-center p-6 @3xl:p-12">
            <h2 className={heading}>{about.subheading || about.heading}</h2>
            {about.highlights.map((item, index) => (
              <Reveal key={index} delay={index * 0.12} className="mt-7 flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <CheckIcon className="size-4" />
                </span>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-foreground/75">{item.text}</p>
                </div>
              </Reveal>
            ))}
            {figures.length > 0 && (
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-foreground/15 pt-6">
                {figures.map(([value, label]) => (
                  <div key={label}>
                    <dt className={cn(display.className, "text-4xl tabular-nums @3xl:text-5xl")}>{value}</dt>
                    <dd className="mt-1 text-sm text-foreground/75">{label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </section>
    </>
  )
  const amenityList = amenities.visible && property.amenities.length > 0 && (
    <section className={section}>
      <h2 className={heading}>{amenities.heading}</h2>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 @3xl:grid-cols-4">
        {property.amenities.map((name, index) => {
          const Icon = PROPERTY_AMENITIES[name as keyof typeof PROPERTY_AMENITIES] ?? CheckIcon
          return (
            <Reveal as="li" key={name} delay={(index % 4) * 0.06} className="flex items-center gap-3">
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full text-primary", tint)}>
                <Icon className="size-5" />
              </span>
              <span className="font-medium">{name}</span>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
  const testimonials = reviews.visible && reviews.items.length > 0 && (
    <section id="reviews" className={section}>
      <div className={cn(panel, "p-5 @3xl:p-12")}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_24rem_at_15%_75%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent),radial-gradient(36rem_22rem_at_85%_35%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent)]" />
      <h2 className={heading}>{reviews.heading}</h2>
      <div className="mt-8 grid gap-4 @2xl:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
        {reviews.items.map((item, index) => (
          <Reveal as="figure" key={index} delay={index * 0.12} lift className={cn(glass, "flex flex-col justify-between gap-6 rounded-2xl p-6")}>
            <blockquote className={cn(display.className, "text-xl leading-snug")}>&ldquo;{item.quote}&rdquo;</blockquote>
            <figcaption className="flex items-center gap-3 text-sm font-semibold">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">{item.name.charAt(0)}</span>
              <span>
                {item.name}
                {item.from && <span className="block font-normal text-foreground/75">{item.from}</span>}
              </span>
            </figcaption>
          </Reveal>
        ))}
      </div>
      </div>
    </section>
  )
  const questions = info.visible && (
  <section className={cn(section, "grid gap-10 @3xl:grid-cols-[1fr_1.4fr]")}>
    <h2 className={heading}>{info.heading}</h2>
    <div className="border-t border-foreground/15 @3xl:mt-2">
      {know.map(([title, text], index) => (
        <details key={title} open={index === 0} className="group border-b border-foreground/15 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
            {title}
            <PlusIcon className="size-4 shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed whitespace-pre-line text-foreground/75">{text}</p>
        </details>
      ))}
    </div>
  </section>
  )

  return (
    <SiteMotion>
    <div style={theme} className="site @container bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/70 backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 @3xl:px-8">
          <a href={base === undefined ? "#" : base || "/"} className={cn(display.className, "flex min-w-0 items-center gap-2.5 text-xl")}>
            {logo && <Image src={logo} alt={named ? "" : property.name} width={160} height={40} className="h-10 w-auto max-w-40 shrink-0 object-contain" />}
            {named && <span className="truncate">{property.name}</span>}
          </a>
          <nav className="hidden items-center gap-7 text-sm @3xl:flex">
            {links.map((link, index) => (
              <a key={index} href={link.href} className="py-3 whitespace-nowrap text-foreground/75 hover:text-foreground">
                {link.label}
              </a>
            ))}
          </nav>
          <a href={view === "home" ? "#book" : `${home}#book`} className={cn(button, "bg-primary text-primary-foreground hover:opacity-90")}>
            {menu.button}
          </a>
        </div>
        {/* On a phone the links sit in their own row, which scrolls sideways. */}
        <nav className="flex gap-6 overflow-x-auto px-5 text-sm @3xl:hidden">
          {links.map((link, index) => (
            <a key={index} href={link.href} className="py-3 whitespace-nowrap text-foreground/75">
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      {view === "gallery" ? (
        <main className={section}>
          <h1 className={heading}>{gallery.heading}</h1>
          {albums.length > 1 && (
            <nav className="mt-6 flex flex-wrap gap-2">
              {albums.map((album, index) => (
                <a key={index} href={`#album-${index}`} className={cn(button, "bg-secondary text-secondary-foreground")}>
                  {album.name}
                </a>
              ))}
            </nav>
          )}
          {albums.map((album, index) => (
            <section key={index} id={`album-${index}`} className="mt-14 scroll-mt-28">
              <h2 className="text-xl font-semibold tracking-tight">{album.name}</h2>
              <div className="mt-4 columns-1 gap-3 @xl:columns-2 @4xl:columns-3">
                {album.photos.map((url) => (
                  <Reveal key={url} className="mb-3 break-inside-avoid overflow-clip rounded-3xl">
                    <Image src={url} alt={album.name} width={900} height={675} className="site-photo h-auto w-full" />
                  </Reveal>
                ))}
              </div>
            </section>
          ))}
        </main>
      ) : view === "about" ? (
        <main>
          {story || (
            <section className={section}>
              <h1 className={heading}>{property.name}</h1>
              <p className="mt-3 max-w-[65ch] leading-relaxed text-foreground/75">{about.text}</p>
            </section>
          )}
          {amenityList}
          {testimonials}
        </main>
      ) : view === "contact" ? (
        <main>
          <section className={section}>
            <h1 className={heading}>Contact us</h1>
            <ul className="mt-8 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-4">
              {ways.map(({ icon: Icon, label, value, href }, index) => (
                <Reveal as="li" key={label} delay={index * 0.08} lift className={cn("rounded-3xl", tint)}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener" className="flex h-full flex-col gap-4 p-6">
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm text-foreground/75">{label}</span>
                      <span className="font-semibold break-words">{value}</span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </ul>
          </section>

          <section className={section}>
            <div className="grid gap-4 @3xl:grid-cols-[1fr_24rem]">
              <iframe
                title={`Map showing ${property.name}`}
                src={`https://www.google.com/maps?q=${place}&output=embed`}
                loading="lazy"
                className="h-full min-h-80 w-full rounded-3xl border-0"
              />
              <div className={cn("rounded-3xl p-6", tint)}>
                <h2 className={cn(display.className, "mb-4 text-2xl")}>{menu.button}</h2>
                <BookingRequest {...request} stacked />
              </div>
            </div>
          </section>

          {questions}
        </main>
      ) : (
        <main>
          <section className={cn(column, "pt-4 @3xl:pt-6")}>
            <div className={panel}>
              <HeroBackdrop>
                <Image src={urls.get(hero.imageId ?? "") ?? cover} alt={property.name} fill preload sizes="(min-width: 80rem) 76rem, 100vw" className="object-cover" />
              </HeroBackdrop>
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/35 to-black/45" />
              <div className="flex min-h-[34rem] flex-col justify-end gap-8 px-4 pt-10 pb-4 text-white @3xl:min-h-[40rem] @3xl:p-10">
                <Enter>
                  <h1 className={cn(display.className, "max-w-2xl text-5xl leading-[1.08] text-balance @3xl:text-6xl")}>{hero.heading}</h1>
                  {intro && <p className="mt-4 line-clamp-3 max-w-xl text-white/90">{intro}</p>}
                </Enter>
                <Enter delay={0.25}>
                  <div className={cn(glass, "rounded-2xl p-4 @3xl:p-5")}>
                    <BookingRequest {...request} />
                  </div>
                </Enter>
              </div>
            </div>
          </section>

          {story}

          {rooms.visible && roomTypes.length > 0 && (
            <section id="rooms" className={section}>
              <h2 className={heading}>{rooms.heading}</h2>
              {rooms.text && <p className="mt-3 max-w-[65ch] text-foreground/75">{rooms.text}</p>}
              <div className="mt-8 grid gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
                {roomTypes.slice(0, 6).map((type) => (
                  <Reveal as="article" key={type.id} delay={(roomTypes.indexOf(type) % 3) * 0.12} lift className="relative overflow-clip rounded-3xl">
                    <Image src={type.images[0]?.file.url ?? "/no-photo.svg"} alt={type.name} width={800} height={1000} className="site-photo aspect-4/5 w-full object-cover" />
                    <div className={cn(glass, "absolute inset-x-3 bottom-3 rounded-2xl p-4")}>
                      <h3 className={cn(display.className, "text-2xl")}>{type.name}</h3>
                      <p className="mt-1 text-sm text-foreground/70">
                        {type.sizeSqM} sq m, sleeps {type.maxGuests}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        {rooms.showPrice ? (
                          <p className="text-lg font-semibold tabular-nums">
                            {formatNpr(type.basePrice)} <span className="text-xs font-normal text-foreground/60">a night</span>
                          </p>
                        ) : (
                          <span />
                        )}
                        <a href="#book" aria-label={`${menu.button}: ${type.name}`} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:rotate-45 active:scale-95">
                          <ArrowUpRightIcon className="size-5" />
                        </a>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {amenityList}

          {venues.length > 0 && (
            <section id="venues" className={section}>
              <h2 className={heading}>{content.venues.heading}</h2>
              <ul className="mt-8 border-t border-foreground/15">
                {venues.map((venue) => (
                  <Reveal as="li" key={venue.id} className="grid items-center gap-5 border-b border-foreground/15 py-7 @3xl:grid-cols-[1fr_18rem]">
                    <div>
                      <h3 className={cn(display.className, "text-3xl")}>{venue.name}</h3>
                      {venue.description && <p className="mt-2 max-w-[55ch] text-sm text-foreground/75">{venue.description}</p>}
                      <p className="mt-3 text-sm font-medium">
                        Up to {venue.capacity} guests
                        {rooms.showPrice && `, ${formatNpr(venue.price)} ${venue.priceUnit.toLowerCase()}`}
                      </p>
                    </div>
                    <div className="overflow-clip rounded-3xl">
                      <Image src={venue.images[0]?.file.url ?? "/no-photo.svg"} alt={venue.name} width={700} height={420} className="site-photo aspect-5/3 w-full object-cover" />
                    </div>
                  </Reveal>
                ))}
              </ul>
            </section>
          )}

          {hasGallery && (
            <section id="gallery" className={section}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className={heading}>{gallery.heading}</h2>
                {galleryHref && (
                  <a href={galleryHref} className={cn(button, "border border-foreground/25 hover:bg-secondary hover:text-secondary-foreground")}>
                    See all photos
                  </a>
                )}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4 @3xl:grid-cols-4">
                {highlights.slice(0, 4).map((url, index) => (
                  <Reveal key={url} delay={index * 0.08} className="overflow-clip rounded-3xl">
                    <Image src={url} alt="" width={800} height={900} className="site-photo aspect-4/5 w-full object-cover" />
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {testimonials}

          {questions}

          <section id="book" className={section}>
            <div className={cn(panel, "grid items-center gap-8 p-5 @3xl:grid-cols-[1fr_24rem] @3xl:p-12")}>
              <Image src={photo(2)} alt="" fill sizes="(min-width: 80rem) 76rem, 100vw" className="-z-10 object-cover" />
              <div className="absolute inset-0 -z-10 bg-black/55" />
              <div className="text-white">
                {closing.visible && (
                  <>
                    <h2 className={heading}>{closing.heading}</h2>
                    {closing.text && <p className="mt-4 max-w-md text-white/90">{closing.text}</p>}
                  </>
                )}
              </div>
              <Reveal className={cn(glass, "rounded-2xl p-5")}>
                <BookingRequest {...request} stacked />
              </Reveal>
            </div>
          </section>
        </main>
      )}

      <footer id="contact" className="mt-10 scroll-mt-24 bg-foreground text-background @3xl:mt-16">
        <div className={cn(column, "pt-14 pb-24 @3xl:pt-20 @3xl:pb-10")}>
          <div className="flex flex-col items-center text-center">
            <h2 className={heading}>Ready to stay with us?</h2>
            <p className="mt-3 text-sm text-background/75">Choose your dates and send them to {property.name}.</p>
            <a href={view === "home" ? "#book" : `${home}#book`} className={cn(button, "mt-6 bg-primary px-8 text-primary-foreground hover:opacity-90")}>
              {menu.button}
            </a>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 @3xl:mt-20 @3xl:grid-cols-4">
            {[
              { title: "Explore", items: links },
              { title: rooms.heading, items: rooms.visible ? roomTypes.slice(0, 6).map((room) => ({ label: room.name, href: `${home}#rooms` })) : [] },
              { title: "Venues", items: venues.slice(0, 6).map((venue) => ({ label: venue.name, href: `${home}#venues` })) },
              { title: "Contact", items: ways.map((way) => ({ label: way.label === "WhatsApp" ? way.label : way.value, href: way.href })) },
            ]
              .filter((group) => group.items.length)
              .map((group) => (
                <nav key={group.title} aria-label={group.title} className="flex flex-col items-start text-sm">
                  <p className="mb-2 font-semibold">{group.title}</p>
                  {group.items.map((item, index) => (
                    <a key={index} href={item.href} className="py-1.5 break-words text-background/75 hover:text-background hover:underline">
                      {item.label}
                    </a>
                  ))}
                </nav>
              ))}
          </div>

          <div className="mt-14 flex flex-col gap-6 @3xl:flex-row @3xl:items-end @3xl:justify-between">
            <div className="flex items-center gap-3">
              {/* A white plate, so a dark logo still shows on the dark footer. */}
              {logo && (
                <span className="rounded-xl bg-white p-2">
                  <Image src={logo} alt={named ? "" : property.name} width={192} height={48} className="h-10 w-auto max-w-44 object-contain" />
                </span>
              )}
              {named && <p className={cn(display.className, "text-2xl")}>{property.name}</p>}
            </div>
            <div className="flex flex-col gap-3 @3xl:items-end">
              {social.length > 0 && (
                <ul className="flex flex-wrap gap-2 @3xl:justify-end">
                  {social.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} target="_blank" rel="noopener" aria-label={item.name} className="flex size-11 items-center justify-center rounded-full border border-background/20 hover:bg-background/10">
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
                          <path d={item.icon.path} />
                        </svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-background/70">
                © {today.slice(0, 4)} {property.name}. {property.address}
              </p>
            </div>
          </div>
        </div>
      </footer>

      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener"
          aria-label={`Message ${property.name} on WhatsApp`}
          className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full border border-foreground/10 bg-white shadow-xl shadow-black/20 transition-transform hover:scale-105 active:scale-95"
        >
          <Image src="/brands/whatsapp.svg" alt="" width={32} height={32} />
        </a>
      )}
    </div>
    </SiteMotion>
  )
}
