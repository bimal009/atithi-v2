import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { TemplateThumbnail } from "@/features/website/components/template-thumbnail"
import { websiteTemplates } from "@/features/website/api/website"

export function TemplateStrip() {
  return (
    <section className="pt-16 pb-8 lg:pt-24 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Pick a design, add your photos</h2>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Your rooms and prices are filled in for you. Change the words, the colours or the whole design whenever you like.
        </p>
      </div>
      <ScrollArea className="mt-10 *:data-[slot=scroll-area-viewport]:snap-x *:data-[slot=scroll-area-viewport]:snap-mandatory *:data-[slot=scroll-area-viewport]:scroll-px-[max(1rem,calc((100vw-80rem)/2+1.5rem))]">
        <ul
          aria-label="Website designs"
          className="flex w-max gap-5 px-[max(1rem,calc((100vw-80rem)/2+1.5rem))] pb-4"
        >
          {websiteTemplates.map((template) => (
            <li key={template.id} className="w-[86vw] shrink-0 snap-start sm:w-140">
              <div className="overflow-hidden rounded-3xl border border-white/70 bg-white">
                <TemplateThumbnail templateId={template.id} />
              </div>
              <p className="mt-4 font-semibold">{template.name}</p>
              <p className="text-sm text-muted-foreground">{template.description}</p>
            </li>
          ))}
        </ul>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  )
}
