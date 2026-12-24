import type { Metadata } from "next"

import { LandingPage } from "@/features/landing/pages/landing-page"

export const metadata: Metadata = {
  title: { absolute: "Hi Atithi, hotel website and booking software for Nepal" },
  description:
    "A website, online booking, room calendar and front desk for hotels and lodges in Nepal. From NPR 5,999 for 6 months, with no commission on bookings.",
}

export default function Page() {
  return <LandingPage />
}
