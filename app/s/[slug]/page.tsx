import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"

import { SitePreview } from "@/features/website/components/site-preview"
import { defaultWebsiteContent } from "@/features/website/schema"
import { db } from "@/lib/db/db"
import { currentPlan, currentSubscription } from "@/lib/plan"

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const { slug } = await params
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

export default function Page({ params }: PageProps<"/s/[slug]">) {
  return (
    <Suspense>
      {params.then(({ slug }) => (
        <Site slug={slug} />
      ))}
    </Suspense>
  )
}

// The public hotel website, open to anyone once it is published.
async function Site({ slug }: { slug: string }) {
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
  const imageIds = [content.hero.imageId, content.about.imageId, ...content.gallery.imageIds].filter(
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

  return (
    <main>
      <SitePreview content={content} property={property} roomTypes={roomTypes} images={images} />
    </main>
  )
}
