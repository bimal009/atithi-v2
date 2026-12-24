import { TemplateThumbnail } from "@/features/website/components/template-thumbnail"
import { websiteTemplates } from "@/features/website/api/website"

export function TemplateStrip() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Pick a design, add your photos</h2>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Your rooms and prices are filled in for you. Change the words, the colours or the whole design whenever you like.
        </p>
      </div>
      <ul
        tabIndex={0}
        aria-label="Website designs"
        className="mt-10 flex snap-x snap-mandatory scroll-px-[max(1rem,calc((100vw-80rem)/2+1.5rem))] gap-5 overflow-x-auto px-[max(1rem,calc((100vw-80rem)/2+1.5rem))] pb-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {websiteTemplates.map((template) => (
          <li key={template.id} className="w-[86vw] shrink-0 snap-start sm:w-140">
            <div className="overflow-hidden rounded-3xl border">
              <TemplateThumbnail templateId={template.id} />
            </div>
            <p className="mt-4 font-semibold">{template.name}</p>
            <p className="text-sm text-muted-foreground">{template.description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
