import Image from "next/image"
import { addDays, format } from "date-fns"
import { ArrowUpRightIcon, MailIcon, PhoneIcon, SearchIcon } from "lucide-react"

import { formatNpr } from "@/lib/format"
import { cn } from "@/lib/utils"

import type { WebsiteFormValues } from "../schema"

// Black or white, whichever reads better on the colour.
function readableOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff"
}

// The hotel website. Its four colours come from the saved content.
// Container queries let the same markup show the desktop and the phone layout.
export function SitePreview({
  content,
  property,
  roomTypes,
  images,
}: {
  content: WebsiteFormValues
  property: { name: string; cover: { url: string } | null; address: string; phone: string; email: string }
  roomTypes: {
    id: string
    name: string
    sizeSqM: number
    maxGuests: number
    basePrice: number
    images: { file: { url: string } }[]
  }[]
  // Urls of the photos the content points to.
  images: { id: string; url: string }[]
}) {
  const { colors, menu, hero, about, rooms, gallery, reviews, closing } = content
  const urls = new Map(images.map((image) => [image.id, image.url]))
  const theme = {
    "--background": colors.background,
    "--foreground": colors.text,
    "--primary": colors.primary,
    "--primary-foreground": readableOn(colors.primary),
    "--secondary": colors.secondary,
    "--secondary-foreground": readableOn(colors.secondary),
  } as React.CSSProperties

  const cover = property.cover?.url ?? "/no-photo.svg"
  const photos = gallery.imageIds.flatMap((id) => urls.get(id) ?? [])
  const today = new Date()
  const stats = roomTypes.length
    ? [
        ["Room types", String(roomTypes.length)],
        ["Guests per room, up to", String(Math.max(...roomTypes.map((type) => type.maxGuests)))],
        ["Rooms from, a night", formatNpr(Math.min(...roomTypes.map((type) => type.basePrice)))],
      ]
    : []
  const [firstWord, ...restOfClosing] = closing.heading.split(" ")

  return (
    <div style={theme} className="@container bg-background text-foreground">
      <div className="p-2 @2xl:p-3">
        <div className="relative isolate overflow-clip rounded-3xl">
          <Image
            src={urls.get(hero.imageId ?? "") ?? cover}
            alt={property.name}
            width={1600}
            height={1000}
            preload
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/65 via-black/25 to-black/45" />

          <div className="flex items-center justify-between gap-3 px-4 py-4 text-white @2xl:px-6">
            <span className="truncate font-semibold">{property.name}</span>
            <span className="hidden gap-1 rounded-full bg-white/15 p-1 text-xs backdrop-blur-md @3xl:flex">
              {menu.items.map((item, index) => (
                <span
                  key={index}
                  className={cn("rounded-full px-3 py-1.5 whitespace-nowrap", index === 0 && "bg-white text-black")}
                >
                  {item.label}
                </span>
              ))}
            </span>
            <span className="rounded-full bg-primary px-4 py-2 text-xs font-medium whitespace-nowrap text-primary-foreground">
              {menu.button}
            </span>
          </div>

          <div className="flex min-h-72 flex-col items-center px-5 pt-8 text-center text-white @2xl:min-h-104 @2xl:pt-12">
            <p className="site-enter max-w-2xl text-3xl leading-[1.05] font-semibold tracking-tight text-balance @2xl:text-5xl">
              {hero.heading}
            </p>
            <p className="site-enter mt-4 line-clamp-3 max-w-md text-sm text-white/85 [animation-delay:120ms]">
              {hero.text}
            </p>
          </div>

          {/* The search panel sits in a notch cut into the bottom of the photo. */}
          <div className="mx-auto w-[94%] max-w-2xl rounded-t-3xl bg-background px-2 pt-2 @2xl:w-4/5">
            <div className="site-enter flex flex-wrap items-center gap-2 rounded-2xl bg-foreground p-3 text-background [animation-delay:240ms]">
              {[
                ["Check-in", format(today, "EEE d MMM")],
                ["Check-out", format(addDays(today, 2), "EEE d MMM")],
                ["Guests", "2 adults"],
              ].map(([label, value]) => (
                <span key={label} className="min-w-24 flex-1 text-xs">
                  <span className="block px-1 pb-1 font-medium">{label}</span>
                  <span className="block rounded-lg bg-background/10 px-2 py-1.5 whitespace-nowrap">{value}</span>
                </span>
              ))}
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <SearchIcon className="size-4" aria-label="Search rooms" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {about.visible && (
        <div className="px-4 py-12 @2xl:px-8 @2xl:py-16">
          <p className="site-reveal mx-auto max-w-xl text-center text-2xl leading-tight tracking-tight text-balance @2xl:text-4xl">
            <span className="block font-semibold">{about.heading}</span>
            <span className="block font-light text-foreground/60">{about.subheading}</span>
          </p>
          <div className="mt-8 grid items-center gap-6 @2xl:grid-cols-[1fr_1.4fr_1fr]">
            <div className="site-reveal flex flex-col gap-6">
              {about.years && (
                <div className="self-start rounded-2xl border border-foreground/15 px-6 py-4 text-center">
                  <p className="text-4xl font-semibold text-primary tabular-nums">{about.years}+</p>
                  <p className="text-xs">years of hosting</p>
                </div>
              )}
              {about.highlights[0] && (
                <div>
                  <p className="font-semibold">{about.highlights[0].title}</p>
                  <p className="mt-1 text-sm text-foreground/65">{about.highlights[0].text}</p>
                </div>
              )}
            </div>
            <div className="site-reveal relative pr-8 pb-6">
              <Image
                src={urls.get(about.imageId ?? "") ?? roomTypes[0]?.images[0]?.file.url ?? cover}
                alt=""
                width={800}
                height={900}
                className="aspect-4/5 w-full rounded-3xl object-cover"
              />
              {about.text && (
                <div className="absolute right-0 bottom-0 w-3/5 rounded-2xl bg-primary p-4 text-primary-foreground">
                  <p className="line-clamp-5 text-sm">{about.text}</p>
                  <span className="mt-3 ml-auto flex size-8 items-center justify-center rounded-full bg-primary-foreground text-primary">
                    <ArrowUpRightIcon className="size-4" />
                  </span>
                </div>
              )}
            </div>
            {about.highlights[1] && (
              <div className="site-reveal @2xl:self-start @2xl:pt-10">
                <p className="font-semibold">{about.highlights[1].title}</p>
                <p className="mt-1 text-sm text-foreground/65">{about.highlights[1].text}</p>
              </div>
            )}
          </div>
          {stats.length > 0 && (
            <div className="site-reveal mt-12 flex flex-wrap justify-between gap-6">
              {stats.map(([label, value]) => (
                <p key={label} className="flex items-center gap-2">
                  <span className="text-4xl font-semibold tracking-tight text-foreground/25 tabular-nums">{value}</span>
                  <span className="max-w-28 rounded-lg bg-foreground px-3 py-1.5 text-[11px] leading-tight text-background">
                    {label}
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {rooms.visible && (
        <div className="px-4 py-10 @2xl:px-8">
          <div className="site-reveal">
            <p className="text-2xl font-semibold tracking-tight @2xl:text-3xl">{rooms.heading}</p>
            {rooms.text && <p className="mt-2 max-w-md text-sm text-foreground/65">{rooms.text}</p>}
          </div>
          <div className="mt-6 grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-3">
            {roomTypes.slice(0, 6).map((type) => (
              <div key={type.id} className="site-reveal rounded-2xl bg-secondary p-2 text-secondary-foreground">
                <Image
                  src={type.images[0]?.file.url ?? "/no-photo.svg"}
                  alt={type.name}
                  width={600}
                  height={400}
                  className="aspect-3/2 w-full rounded-xl object-cover"
                />
                <div className="flex items-end justify-between gap-3 px-2 pt-3 pb-1">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{type.name}</p>
                    <p className="text-xs opacity-70">
                      {type.sizeSqM} sq m, sleeps {type.maxGuests}
                    </p>
                  </div>
                  {rooms.showPrice && (
                    <p className="shrink-0 text-sm font-semibold tabular-nums">{formatNpr(type.basePrice)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {gallery.visible && photos.length > 0 && (
        <div className="px-4 py-10 @2xl:px-8">
          <p className="site-reveal text-2xl font-semibold tracking-tight @2xl:text-3xl">{gallery.heading}</p>
          <div className="mt-6 grid auto-rows-32 grid-flow-dense grid-cols-2 gap-3 @2xl:auto-rows-44 @2xl:grid-cols-4">
            {photos.map((url, index) => (
              <div
                key={url}
                className={cn("site-reveal relative overflow-clip rounded-2xl", index % 5 === 0 && "col-span-2 row-span-2")}
              >
                <Image src={url} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {reviews.visible && reviews.items.length > 0 && (
        <div className="mx-2 my-6 rounded-3xl bg-primary px-4 py-8 text-primary-foreground @2xl:mx-3 @2xl:px-6">
          <p className="site-reveal text-2xl font-semibold tracking-tight">{reviews.heading}</p>
          <div className="mt-6 grid gap-4 @2xl:grid-cols-3">
            {reviews.items.map((item, index) => (
              <figure key={index} className="site-reveal flex flex-col justify-between gap-6 rounded-2xl bg-foreground p-5 text-background">
                <blockquote className="text-sm">&ldquo;{item.quote}&rdquo;</blockquote>
                <figcaption className="text-sm font-semibold">
                  {item.name}
                  <span className="block text-xs font-normal opacity-70">{item.from}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {closing.visible && (
        <div className="px-4 py-14 text-center @2xl:py-20">
          <p className="site-reveal text-5xl leading-none font-semibold tracking-tighter uppercase @2xl:text-7xl">
            <span className="text-foreground/40">{firstWord}</span> {restOfClosing.join(" ")}
          </p>
          <div className="site-reveal mt-6 inline-flex max-w-full items-center gap-3 rounded-2xl bg-primary p-2 pl-4 text-left text-primary-foreground">
            <span className="max-w-56 text-xs">{closing.text || menu.button}</span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
              <ArrowUpRightIcon className="size-5" aria-label={menu.button} />
            </span>
          </div>
        </div>
      )}

      <div className="bg-foreground px-5 py-8 text-sm text-background @2xl:px-8">
        <div className="grid gap-6 @2xl:grid-cols-3">
          <div>
            <p className="font-semibold">{property.name}</p>
            <p className="mt-2 text-xs opacity-70">{property.address}</p>
          </div>
          <div className="flex flex-col gap-1.5 text-xs opacity-70">
            {menu.items.map((item, index) => (
              <span key={index}>{item.label}</span>
            ))}
          </div>
          <div className="flex flex-col gap-3 text-xs">
            {[
              [PhoneIcon, `+977 ${property.phone}`] as const,
              [MailIcon, property.email] as const,
            ].map(([Icon, value]) =>
              value ? (
                <span key={value} className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="truncate">{value}</span>
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
