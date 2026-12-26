import Image from "next/image"

const ITEMS = [
  {
    title: "One inbox for every message",
    text: "WhatsApp, Messenger and Instagram in one list, with the guest's booking beside the chat.",
    image: "/landing/screen-inbox.webp",
    width: 1744,
    height: 1100,
    className: "lg:col-span-7",
  },
  {
    title: "Housekeeping",
    text: "Cleaners see which room to do first and mark it done on their phone.",
    image: "/landing/screen-housekeeping.webp",
    width: 1160,
    height: 1000,
    className: "lg:col-span-5",
  },
]

export function DailyWork() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:py-24">
      <h2 className="mx-auto max-w-xl text-center text-3xl font-bold tracking-tight text-balance md:text-5xl">
        Keep guests and staff in step
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
        Answer messages, assign cleaning and send reminders from the same place you take bookings. Included in Growth and Pro.
      </p>
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        {ITEMS.map((item) => (
          <article key={item.title} className={`flex min-w-0 flex-col overflow-hidden panel rounded-3xl pt-6 pl-6 md:pt-8 md:pl-8 ${item.className}`}>
            <h3 className="text-2xl font-bold tracking-tight">{item.title}</h3>
            <p className="mt-2 max-w-md pr-6 text-muted-foreground">{item.text}</p>
            <Image
              src={item.image}
              alt=""
              width={item.width}
              height={item.height}
              sizes="(min-width: 1024px) 720px, 95vw"
              className="mt-8 h-64 w-full rounded-tl-2xl border-t border-l object-cover object-left-top sm:h-80"
            />
          </article>
        ))}
      </div>
    </section>
  )
}
