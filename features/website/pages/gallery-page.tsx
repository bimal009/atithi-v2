"use client"

import Image from "next/image"
import { UploadIcon } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { DemoButton } from "@/components/shared/demo-button"
import { PriceLines } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { cn } from "@/lib/utils"

import { useGallery } from "../client/use-website"
import { WebsiteTabs } from "../components/website-tabs"

export function GalleryPage({ propertyId }: { propertyId: string }) {
  const [{ album, photo: photoId }, setParams] = useQueryStates({
    album: parseAsString.withDefault("All"),
    photo: parseAsString,
  })
  const { data: photos } = useGallery()

  if (!photos) return <PageSkeleton />

  const items = photos.filter((photo) => album === "All" || photo.album === album)
  const selected = items.find((photo) => photo.id === photoId) ?? items[0]

  return (
    <Page>
      <PageHeader title="Gallery" description={`${photos.length} photos on your website.`}>
        <DemoButton variant="default">
          <UploadIcon />
          Upload photos
        </DemoButton>
      </PageHeader>
      <WebsiteTabs propertyId={propertyId} />
      <Tabs value={album} onValueChange={(value) => setParams({ album: value, photo: null })}>
        <TabsList>
          {["All", "Rooms", "Outside"].map((name) => (
            <TabsTrigger key={name} value={name} className="px-3">
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {items.map((photo) => (
            <li key={photo.id}>
              <button type="button" className="w-full text-left" onClick={() => setParams({ photo: photo.id })}>
                <Image
                  src={photo.src}
                  alt={photo.title}
                  width={600}
                  height={400}
                  className={cn(
                    "aspect-3/2 w-full rounded-xl object-cover",
                    photo.id === selected?.id && "ring-2 ring-primary ring-offset-2"
                  )}
                />
                <span className="mt-1.5 block text-xs text-muted-foreground">{photo.title}</span>
              </button>
            </li>
          ))}
        </ul>
        {selected && (
          <SectionCard title={selected.title}>
            <div className="flex flex-col gap-4">
              <Image
                src={selected.src}
                alt={selected.title}
                width={640}
                height={426}
                className="aspect-3/2 w-full rounded-lg object-cover"
              />
              <PriceLines items={[["Album", selected.album]]} />
              <DemoButton variant="destructive">Delete photo</DemoButton>
            </div>
          </SectionCard>
        )}
      </div>
    </Page>
  )
}
