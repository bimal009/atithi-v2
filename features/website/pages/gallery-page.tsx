"use client"

import Image from "next/image"
import Link from "next/link"
import { parseAsString, useQueryState } from "nuqs"

import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { useProperty } from "@/features/properties/client/use-properties"
import { useRoomTypes } from "@/features/room-type/client/use-room-type"
import { useVenues } from "@/features/venues/client/use-venues"
import { plural } from "@/lib/format"

import { WebsiteTabs } from "../components/website-tabs"

const albums = ["All", "Property", "Rooms", "Halls"]

export function GalleryPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const [album, setAlbum] = useQueryState("album", parseAsString.withDefault("All"))
  const { data: property } = useProperty(propertyId)
  const { data: roomTypes } = useRoomTypes(propertyId)
  const { data: venues } = useVenues(propertyId)

  if (!property || !roomTypes || !venues) return <PageSkeleton variant="cards" />

  const photos = [
    ...(property.cover ? [{ id: property.cover.id, src: property.cover.url, title: property.name, album: "Property" }] : []),
    ...roomTypes.flatMap((type) =>
      type.images.map(({ file }) => ({ id: file.id, src: file.url, title: type.name, album: "Rooms" })),
    ),
    ...venues.flatMap((venue) =>
      venue.images.map(({ file }) => ({ id: file.id, src: file.url, title: venue.name, album: "Halls" })),
    ),
  ]
  const items = photos.filter((photo) => album === "All" || photo.album === album)

  return (
    <Page>
      <PageHeader title="Gallery" description={`${plural(photos.length, "photo")} from your property, room types and venues.`}>
        <Link href={`${base}/website/editor#gallery`} className={buttonVariants()}>
          Edit website gallery
        </Link>
      </PageHeader>
      <WebsiteTabs propertyId={propertyId} />
      <Tabs value={album} onValueChange={(value) => setAlbum(value)}>
        <TabsList>
          {albums.map((name) => (
            <TabsTrigger key={name} value={name} className="px-3">
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No photos yet</EmptyTitle>
            <EmptyDescription>Photos you add to room types and venues show here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href={`${base}/room-types`} className={buttonVariants()}>
              Go to room types
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((photo) => (
            <li key={photo.id}>
              <Image src={photo.src} alt={photo.title} width={600} height={400} className="aspect-3/2 w-full rounded-xl object-cover" />
              <span className="mt-1.5 block text-xs text-muted-foreground">{photo.title}</span>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}
