"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  AlignLeftIcon,
  ArrowLeftIcon,
  BedDoubleIcon,
  ImageIcon,
  MenuIcon,
  PanelBottomIcon,
} from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"
import { useForm, useWatch } from "react-hook-form"

import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { usePropertyPath } from "@/hooks/use-property-path"
import type { Property } from "@/features/properties/api/properties"
import type { RoomType } from "@/features/room-type/schema"

import { useSaveContent } from "../client/use-website"
import { siteSections, websiteFormSchema, type WebsiteFormValues } from "../schema"
import { BrowserFrame } from "./browser-frame"
import { EditorPanel } from "./editor-panel"
import { PublishDialog } from "./publish-dialog"
import { SitePreview } from "./site-preview"

const SECTIONS = {
  menu: { label: "Menu", icon: MenuIcon },
  hero: { label: "Hero", icon: ImageIcon },
  rooms: { label: "Rooms", icon: BedDoubleIcon },
  about: { label: "About", icon: AlignLeftIcon },
  footer: { label: "Footer", icon: PanelBottomIcon },
}

const WIDTHS = { desktop: "max-w-5xl", tablet: "max-w-2xl", phone: "max-w-sm" }

export function WebsiteEditor({
  content,
  domain,
  property,
  roomTypes,
}: {
  content: WebsiteFormValues
  domain: string
  property: Property
  roomTypes: RoomType[]
}) {
  const { base } = usePropertyPath()
  const [{ section, device }, setParams] = useQueryStates({
    section: parseAsStringLiteral(siteSections).withDefault("hero"),
    device: parseAsStringLiteral(["desktop", "tablet", "phone"]).withDefault("desktop"),
  })
  const saveContent = useSaveContent()

  const form = useForm<WebsiteFormValues>({
    resolver: zodResolver(websiteFormSchema),
    defaultValues: content,
  })
  const values = useWatch({ control: form.control }) as WebsiteFormValues

  const onSubmit = form.handleSubmit((data) =>
    saveContent.mutate(data, {
      onSuccess: () => {
        form.reset(data)
        toast.add({ title: "Draft saved", type: "success" })
      },
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex min-h-svh flex-col lg:h-svh">
      <header className="flex flex-wrap items-center gap-3 border-b bg-card px-4 py-2.5">
        <Link
          href={`${base}/website`}
          aria-label="Back to website"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="flex-1 truncate font-semibold">{property.name} website</h1>
        <Tabs value={device} onValueChange={(value) => setParams({ device: value })} className="hidden md:flex">
          <TabsList>
            <TabsTrigger value="desktop" className="px-3">Desktop</TabsTrigger>
            <TabsTrigger value="tablet" className="px-3">Tablet</TabsTrigger>
            <TabsTrigger value="phone" className="px-3">Phone</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button type="submit" variant="outline" disabled={!form.formState.isDirty || saveContent.isPending}>
          {form.formState.isDirty ? "Save draft" : "Saved"}
        </Button>
        <PublishDialog />
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Sections" className="flex shrink-0 gap-1 overflow-x-auto border-b bg-card p-3 lg:w-52 lg:flex-col lg:border-r lg:border-b-0">
          {siteSections.map((name) => {
            const { label, icon: Icon } = SECTIONS[name]
            return (
              <Button
                key={name}
                type="button"
                variant="ghost"
                aria-current={name === section ? "true" : undefined}
                className="justify-start px-3 aria-current:bg-accent aria-current:text-accent-foreground"
                onClick={() => setParams({ section: name })}
              >
                <Icon />
                {label}
              </Button>
            )
          })}
        </nav>
        <div className="min-w-0 flex-1 overflow-y-auto bg-muted p-4 md:p-6">
          <BrowserFrame url={domain} className={cn("mx-auto", WIDTHS[device])}>
            <SitePreview content={values} property={property} roomTypes={roomTypes} selected={section} />
          </BrowserFrame>
        </div>
        <aside className="flex shrink-0 flex-col gap-4 overflow-y-auto border-t bg-card p-4 lg:w-80 lg:border-t-0 lg:border-l">
          <EditorPanel control={form.control} section={section} />
        </aside>
      </div>
    </form>
  )
}
