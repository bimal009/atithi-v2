"use client"

import Link from "next/link"
import { notFound, useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { usePropertyPath } from "@/hooks/use-property-path"

import { websiteTemplates } from "../api/website"
import { useChangeTemplate } from "../client/use-website"
import { BrowserFrame } from "../components/browser-frame"
import { TemplateThumbnail } from "../components/template-thumbnail"

export function TemplatePreviewPage() {
  const router = useRouter()
  const { base } = usePropertyPath()
  const { templateId } = useParams<{ templateId: string }>()
  const changeTemplate = useChangeTemplate()
  const template = websiteTemplates.find((item) => item.id === templateId)

  if (!template) notFound()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-2.5 md:px-6">
        <Link href={`${base}/website/templates`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon />
          Templates
        </Link>
        <h1 className="font-semibold">{template.name}</h1>
        <p className="min-w-40 flex-1 text-xs text-muted-foreground">
          Preview with your own content. Nothing has changed yet.
        </p>
        <Button
          disabled={changeTemplate.isPending}
          onClick={() =>
            changeTemplate.mutate(template.id, {
              onSuccess: () => {
                toast.add({ title: `${template.name} is now in use`, type: "success" })
                router.push(`${base}/website`)
              },
            })
          }
        >
          Use this template
        </Button>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
        <BrowserFrame url="Preview">
          <TemplateThumbnail templateId={template.id} large />
        </BrowserFrame>
      </main>
    </div>
  )
}
