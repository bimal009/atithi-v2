import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

import { QUESTIONS } from "../api/content"

export function Questions() {
  return (
    <section
      id="questions"
      className="mx-auto grid max-w-7xl scroll-mt-16 gap-8 px-4 pb-16 md:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:pb-24"
    >
      <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Common questions</h2>
      <Accordion className="rounded-3xl bg-card px-5 py-2 md:px-7" defaultValue={[QUESTIONS[0].question]}>
        {QUESTIONS.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger className="py-4 text-base">{item.question}</AccordionTrigger>
            <AccordionContent className="max-w-prose pb-5 text-base text-muted-foreground">
              {item.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
