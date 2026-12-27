import Image from "next/image"

import { formatNpr } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Property } from "@/features/properties/api/properties"
import type { RoomType } from "@/features/room-type/api/room-type"

import type { SiteSection, WebsiteFormValues } from "../schema"

const buttonClass =
  "inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-xs font-medium whitespace-nowrap text-primary-foreground"

// The hotel website. Colours come from data-site-theme in globals.css.
// Container queries let the same markup show the desktop and the phone layout.
export function SitePreview({
  content,
  property,
  roomTypes,
  selected,
}: {
  content: WebsiteFormValues
  property: Property
  roomTypes: RoomType[]
  selected?: SiteSection
}) {
  const section = (name: SiteSection) =>
    cn(selected === name && "outline-2 -outline-offset-2 outline-primary")

  return (
    <div data-site-theme={content.theme} className="@container bg-background text-foreground">
      <div className={cn("flex items-center justify-between gap-4 px-4 py-3 @2xl:px-6", section("menu"))}>
        <span className="font-semibold">{property.name}</span>
        <span className="flex items-center gap-5 text-sm">
          {content.menu.items.map((item, index) => (
            <span key={index} className="hidden @2xl:inline">
              {item.label}
            </span>
          ))}
          <span className={buttonClass}>{content.menu.button}</span>
        </span>
      </div>

      <div className={cn("px-3 pb-6 @2xl:px-4", section("hero"))}>
        <Image
          src={property.cover?.url ?? "/no-photo.svg"}
          alt={property.name}
          width={1400}
          height={720}
          className="h-60 w-full rounded-xl object-cover @2xl:h-90"
        />
        <div className="relative mx-3 -mt-6 grid grid-cols-2 items-center gap-1 rounded-xl border bg-background p-2 text-xs shadow-md @2xl:mx-6 @2xl:-mt-9 @2xl:grid-cols-[1fr_1fr_1fr_auto]">
          {[
            ["Check-in", "Sat 26 Dec"],
            ["Check-out", "Mon 28 Dec"],
            ["Guests", "2 adults"],
          ].map(([label, value]) => (
            <span key={label} className="px-3 py-1.5 last-of-type:hidden @2xl:last-of-type:block">
              <span className="block text-muted-foreground">{label}</span>
              <span className="block text-sm font-medium">{value}</span>
            </span>
          ))}
          <b className={cn(buttonClass, "col-span-2 @2xl:col-span-1")}>Check rooms</b>
        </div>
        <div className="flex flex-col gap-2 px-2 pt-6 @2xl:flex-row @2xl:items-end @2xl:justify-between @2xl:gap-8">
          <p className="text-xl font-semibold tracking-tight @2xl:text-3xl">{content.hero.heading}</p>
          <p className="max-w-sm text-sm text-muted-foreground">{content.hero.text}</p>
        </div>
      </div>

      {content.rooms.visible && (
        <div className={cn("px-4 py-6 @2xl:px-6", section("rooms"))}>
          <p className="mb-4 text-lg font-semibold">{content.rooms.heading}</p>
          <div className="grid gap-4 @2xl:grid-cols-3">
            {roomTypes.slice(0, 3).map((type) => (
              <div key={type.id}>
                <Image
                  src={type.images[0]?.file.url ?? "/no-photo.svg"}
                  alt={type.name}
                  width={600}
                  height={400}
                  className="aspect-3/2 w-full rounded-xl object-cover"
                />
                <p className="mt-3 text-sm font-semibold">{type.name}</p>
                <p className="text-xs text-muted-foreground">
                  {type.sizeSqM} sq m, sleeps {type.maxGuests}
                </p>
                {content.rooms.showPrice && (
                  <p className="mt-1.5 text-sm">
                    <span className="font-semibold tabular-nums">{formatNpr(type.basePrice)}</span>{" "}
                    <span className="text-xs text-muted-foreground">a night</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {content.about.visible && (
        <div className={cn("px-4 py-3 @2xl:px-6", section("about"))}>
          <div className="grid overflow-hidden rounded-xl bg-accent @2xl:grid-cols-2">
            <div className="self-center p-6">
              <p className="text-lg font-semibold">{content.about.heading}</p>
              <p className="mt-2 text-sm text-muted-foreground">{content.about.text}</p>
            </div>
            <Image
              src="/images/heritage.jpg"
              alt=""
              width={700}
              height={400}
              className="h-full max-h-56 w-full object-cover"
            />
          </div>
        </div>
      )}

      <div
        className={cn(
          "mt-4 flex flex-wrap justify-between gap-3 border-t px-4 py-6 text-xs text-muted-foreground @2xl:px-6",
          section("footer")
        )}
      >
        <span>{property.address}</span>
        <span className="tabular-nums">+977 {property.phone}</span>
      </div>
    </div>
  )
}
