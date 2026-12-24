import Image from "next/image"

import { cn } from "@/lib/utils"

const button =
  "mt-6 inline-flex h-12 items-center rounded-full bg-primary px-7 font-medium text-primary-foreground"

function Photo({ name, className }: { name: string; className: string }) {
  return (
    <Image
      src={`/images/${name}.jpg`}
      alt=""
      width={900}
      height={600}
      className={`w-full rounded-xl object-cover ${className}`}
    />
  )
}

function Header() {
  return (
    <div className="flex h-20 items-center justify-between px-10">
      <span className="text-lg font-semibold">Himalayan Retreat</span>
      <span className="flex gap-7">
        <span>Rooms</span>
        <span>Dining</span>
        <span>Contact</span>
      </span>
    </div>
  )
}

const LAYOUTS: Record<string, { theme: string; content: React.ReactNode }> = {
  haven: {
    theme: "forest",
    content: (
      <>
        <Header />
        <div className="px-6">
          <Photo name="himalayan" className="h-[440px]" />
          <p className="px-2 pt-7 text-5xl font-semibold tracking-tight">Wake up to Machhapuchhre</p>
        </div>
      </>
    ),
  },
  courtyard: {
    theme: "brick",
    content: (
      <div className="h-full bg-accent">
        <Header />
        <div className="grid grid-cols-2 items-center gap-10 px-10 pt-4">
          <div>
            <p className="text-5xl leading-tight font-semibold tracking-tight">
              A family house beside the lake
            </p>
            <span className={button}>See our rooms</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Photo name="heritage" className="h-[430px]" />
            <div className="flex flex-col gap-4 pt-12">
              <Photo name="himalayan" className="h-[205px]" />
              <Photo name="deluxe" className="h-[205px]" />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  riverbank: {
    theme: "lake",
    content: (
      <div className="h-full bg-accent">
        <Photo name="himalayan" className="h-[330px] rounded-none" />
        <div className="relative -mt-14 grid grid-cols-3 gap-5 px-10">
          {["deluxe", "twin", "suite"].map((name) => (
            <div key={name} className="rounded-xl bg-background p-4">
              <Photo name={name} className="h-[180px]" />
              <p className="mt-4 text-lg font-semibold capitalize">{name} room</p>
              <span className={button}>Book</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  lodge: {
    theme: "slate",
    content: (
      <div className="text-center">
        <p className="pt-9 text-lg font-semibold">Himalayan Retreat</p>
        <p className="px-24 pt-6 text-5xl leading-tight font-semibold tracking-tight">
          Quiet rooms near Phewa Lake
        </p>
        <span className={button}>Check rooms</span>
        <div className="grid grid-cols-3 items-end gap-4 px-6 pt-9">
          <Photo name="twin" className="h-[230px]" />
          <Photo name="himalayan" className="h-[300px]" />
          <Photo name="suite" className="h-[230px]" />
        </div>
      </div>
    ),
  },
}

// Drawn at double size and scaled down, so it reads as a small page.
// "large" shows it at full size on wide screens.
export function TemplateThumbnail({
  templateId,
  large,
}: {
  templateId: string
  large?: boolean
}) {
  const layout = LAYOUTS[templateId]
  return (
    <div className="relative aspect-16/10 w-full overflow-hidden" aria-hidden="true">
      <div
        data-site-theme={layout.theme}
        className={cn(
          "absolute top-0 left-0 size-[200%] origin-top-left scale-50 bg-background text-foreground",
          large && "lg:size-full lg:scale-100"
        )}
      >
        {layout.content}
      </div>
    </div>
  )
}
