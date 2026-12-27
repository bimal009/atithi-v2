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

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import type { Property } from "@/features/properties/api/properties"
import type { RoomType } from "@/features/room-type/api/room-type"

import { useSaveWebsite } from "../client/use-website"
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
  propertyId,
  content,
  domain,
  property,
  roomTypes,
}: {
  propertyId: string
  content: WebsiteFormValues
  domain: string
  property: Property
  roomTypes: RoomType[]
}) {
  const base = `/properties/${propertyId}`
  const [{ section, device }, setParams] = useQueryStates({
    section: parseAsStringLiteral(siteSections).withDefault("hero"),
    device: parseAsStringLiteral(["desktop", "tablet", "phone"]).withDefault("desktop"),
  })
  const saveContent = useSaveWebsite(propertyId)

  const form = useForm<WebsiteFormValues>({
    resolver: zodResolver(websiteFormSchema),
    defaultValues: content,
  })
  const values = useWatch({ control: form.control }) as WebsiteFormValues

  const onSubmit = form.handleSubmit((data) =>
    saveContent.mutate({ content: data }, {
      onSuccess: () => {
        form.reset(data)
        toast.add({ title: "Draft saved", type: "success" })
      },
    })
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex min-h-svh flex-col lg:h-svh">
      <header className="flex flex-wrap items-center gap-3 border-b glass bg-white/75 px-4 py-2.5">
        <Link
          href={`${base}/website`}
          aria-label="Back to website"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="flex-1 truncate text-lg font-semibold tracking-tight">{property.name} website</h1>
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
        <PublishDialog propertyId={propertyId} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ScrollArea className="shrink-0 border-b bg-card lg:w-52 lg:border-r lg:border-b-0">
          <nav aria-label="Sections" className="flex gap-1 p-3 lg:flex-col">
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
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 min-w-0 flex-1 bg-muted">
          <div className="p-4 md:p-6">
            <BrowserFrame url={domain} className={cn("mx-auto", WIDTHS[device])}>
              <SitePreview content={values} property={property} roomTypes={roomTypes} selected={section} />
            </BrowserFrame>
          </div>
        </ScrollArea>
        <ScrollArea className="flex min-h-0 flex-col *:data-[slot=scroll-area-viewport]:min-h-0 shrink-0 border-t bg-card lg:w-80 lg:border-t-0 lg:border-l">
          <aside className="flex flex-col gap-4 p-4">
            <EditorPanel control={form.control} section={section} />
          </aside>
        </ScrollArea>
      </div>
    </form>
  )
}
