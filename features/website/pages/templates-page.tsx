"use client"

import Link from "next/link"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { Page, PageHeader, PageSkeleton } from "@/components/layout/page"

import { websiteTemplates } from "../api/website"
import { useSaveWebsite, useWebsite } from "../client/use-website"
import { TemplateThumbnail } from "../components/template-thumbnail"
import { WebsiteTabs } from "../components/website-tabs"

export function TemplatesPage({ propertyId }: { propertyId: string }) {
  const base = `/properties/${propertyId}`
  const { data: website } = useWebsite(propertyId)
  const save = useSaveWebsite(propertyId)

  if (!website) return <PageSkeleton variant="cards" />

  return (
    <Page>
      <PageHeader
        title="Templates"
        description="Your text, photos and prices move with you when you switch."
      />
      <WebsiteTabs propertyId={propertyId} />
      <div className="grid gap-5 md:grid-cols-2">
        {websiteTemplates.map((template) => {
          const inUse = template.id === website.template
          return (
            <Card key={template.id} className={inUse ? "gap-0 py-0 ring-primary" : "gap-0 py-0"}>
              <div className="border-b">
                <TemplateThumbnail templateId={template.id} />
              </div>
              <div className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">{template.name}</h2>
                    <p className="text-muted-foreground">{template.description}</p>
                  </div>
                  {inUse && (
                    <Badge variant="accent">
                      <CheckIcon />
                      In use
                    </Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`${base}/website/templates/${template.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Preview
                  </Link>
                  {!inUse && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={save.isPending}
                      onClick={() =>
                        save.mutate({ template: template.id }, {
                          onSuccess: () =>
                            toast.add({ title: `${template.name} is now in use`, type: "success" }),
                        })
                      }
                    >
                      Use template
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </Page>
  )
}
