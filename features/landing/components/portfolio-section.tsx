import Image from "next/image"

export function PortfolioSection() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-14 lg:py-14">
        <div className="lg:order-last">
          <h2 className="text-3xl font-bold tracking-tight text-balance md:text-5xl">
            Two hotels or ten, one login
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            Compare every property on one page, then open the one that needs you. The owner view comes with Growth and Pro.
          </p>
        </div>
        <div className="flex min-w-0 lg:justify-end">
          <Image
            src="/landing/screen-owner.webp"
            alt="Owner view with occupancy and revenue for three properties"
            width={2000}
            height={1194}
            sizes="(min-width: 1024px) 900px, 95vw"
            className="w-full shrink-0 rounded-3xl border border-white/70 shadow-2xl shadow-[rgb(30_45_70/0.25)] lg:w-[56rem]"
          />
        </div>
      </div>
    </section>
  )
}
