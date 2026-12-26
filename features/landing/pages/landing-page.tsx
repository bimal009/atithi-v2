import { BookingTour } from "../components/booking-tour"
import { Closing } from "../components/closing"
import { DailyWork } from "../components/daily-work"
import { Hero } from "../components/hero"
import { LandingFooter } from "../components/landing-footer"
import { LandingHeader } from "../components/landing-header"
import { PortfolioSection } from "../components/portfolio-section"
import { PricingSection } from "../components/pricing-section"
import { Questions } from "../components/questions"
import { TemplateStrip } from "../components/template-strip"

export function LandingPage() {
  return (
    <div className="bg-background">
      <LandingHeader />
      <main>
        <Hero />
        <BookingTour />
        <TemplateStrip />
        <PortfolioSection />
        <DailyWork />
        <PricingSection />
        <Questions />
        <Closing />
      </main>
      <LandingFooter />
    </div>
  )
}
