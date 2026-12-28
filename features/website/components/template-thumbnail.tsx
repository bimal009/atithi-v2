import Image from "next/image"

import { cn } from "@/lib/utils"

// Drawn at double size and scaled down, so it reads as a small page.
// "large" shows it at full size on wide screens.
export function TemplateThumbnail({ large }: { large?: boolean }) {
  return (
    <div className="relative aspect-16/10 w-full overflow-hidden" aria-hidden="true">
      <div
        className={cn(
          "absolute top-0 left-0 size-[200%] origin-top-left scale-50 bg-background p-3 text-foreground",
          large && "lg:size-full lg:scale-100"
        )}
      >
        <div className="relative isolate flex h-full flex-col items-center overflow-hidden rounded-3xl text-white">
          <Image src="/images/himalayan.jpg" alt="" fill sizes="900px" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-black/35" />
          <div className="flex w-full items-center justify-between px-8 py-6">
            <span className="text-lg font-semibold">Your hotel</span>
            <span className="rounded-full bg-primary px-5 py-2.5 font-medium">Book now</span>
          </div>
          <p className="mt-10 text-5xl font-semibold tracking-tight">Wake up to the hills</p>
          <div className="mt-auto w-4/5 rounded-t-3xl bg-background px-2 pt-2">
            <div className="flex items-center gap-3 rounded-2xl bg-foreground p-4 text-background">
              {["Check-in", "Check-out", "Guests"].map((label) => (
                <span key={label} className="flex-1 rounded-lg bg-background/10 px-3 py-2">
                  {label}
                </span>
              ))}
              <span className="size-11 rounded-full bg-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
