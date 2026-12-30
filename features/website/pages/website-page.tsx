"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { PencilIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { InputField } from "@/components/shared/form-fields"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"
import { PriceLines } from "@/components/shared/description-list"
import { SectionCard } from "@/components/shared/section-card"
import { StatusBadge } from "@/components/shared/status-badge"
import { useProperty } from "@/features/properties/client/use-properties"
import { formatDate } from "@/lib/format"

import { websiteTemplates } from "../api/website"
import { useSaveWebsite, useWebsite } from "../client/use-website"
import { PublishDialog } from "../components/publish-dialog"
import { WebsiteTabs } from "../components/website-tabs"
import { updateWebsiteSchema } from "../schema"

export function WebsitePage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: website } = useWebsite(propertyId)
  const { data: property } = useProperty(propertyId)

  if (!website || !property) return <PageSkeleton variant="cards" />

  const siteUrl = `/s/${property.slug}`
  const siteName = `${window.location.host}${siteUrl}`

  return (
    <Page>
      <PageHeader
        title={
          <>
            Website
            <StatusBadge status={website.publishedAt ? "Live" : "Draft"} />
          </>
        }
        description={website.publishedAt ? `Last published ${formatDate(website.publishedAt, "d MMMM")}.` : "Not published yet."}
      >
        <Link href={`${base}/website/editor`} className={buttonVariants()}>
          <PencilIcon />
          Edit website
        </Link>
      </PageHeader>
      <WebsiteTabs propertyId={propertyId} />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <SectionCard title={website.unpublished ? "Changes not published" : "Up to date"}>
          <div className="flex flex-col items-start gap-4">
            {website.publishedAt ? (
              <p className="text-muted-foreground">
                Guests see your saved website at{" "}
                <Link href={siteUrl} target="_blank" className="font-medium text-primary underline">
                  {siteName}
                </Link>
              </p>
            ) : (
              <p className="text-muted-foreground">
                Publish to open your website at {siteName}.
              </p>
            )}
            <PublishDialog propertyId={propertyId} />
          </div>
        </SectionCard>
        <SectionCard title="Setup">
          <PriceLines
            items={[
              [
                "Template",
                websiteTemplates.find((template) => template.id === website.template)?.name,
              ],
              ["Domain", property.customDomain ?? "Not connected"],
              ["Payments", "Taken at the property"],
            ]}
          />
        </SectionCard>
        <SectionCard title="Your own domain">
          <DomainForm propertyId={propertyId} domain={property.customDomain ?? ""} />
        </SectionCard>
      </div>
    </Page>
  )
}

function DomainForm({ propertyId, domain }: { propertyId: string; domain: string }) {
  const save = useSaveWebsite(propertyId)
  const form = useForm({
    resolver: zodResolver(updateWebsiteSchema.pick({ customDomain: true })),
    defaultValues: { customDomain: domain },
  })

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, { onSuccess: () => toast.add({ title: "Domain saved", type: "success" }) })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col items-start gap-4">
      <InputField
        control={form.control}
        name="customDomain"
        label="Domain"
        placeholder="yourhotel.com"
        description="We connect it for you after you save. Leave it empty to remove it."
      />
      <Button type="submit" disabled={save.isPending}>
        Save domain
      </Button>
    </form>
  )
}
