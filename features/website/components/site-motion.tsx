"use client"

import { useRef } from "react"
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "motion/react"

const ease = [0.16, 1, 0.3, 1] as const

// Movement stops for visitors who ask their device for less of it.
export function SiteMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

// Rises into place when scrolled to. `lift` also raises it under the pointer.
export function Reveal({
  as = "div",
  delay = 0,
  lift = false,
  className,
  children,
}: {
  as?: "div" | "article" | "figure" | "li"
  delay?: number
  lift?: boolean
  className?: string
  children: React.ReactNode
}) {
  const Tag = motion[as] as typeof motion.div
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease, delay }}
      whileHover={lift ? { y: -8, transition: { type: "spring", stiffness: 260, damping: 22 } } : undefined}
    >
      {children}
    </Tag>
  )
}

// Comes into focus as the page opens.
export function Enter({ delay = 0, className, children }: { delay?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

// The top photo settles on arrival, then moves slower than the page.
export function HeroBackdrop({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"])

  return (
    <motion.div ref={ref} className="absolute inset-0 -z-10" style={still ? undefined : { y }}>
      <motion.div className="absolute inset-0" initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease }}>
        {children}
      </motion.div>
    </motion.div>
  )
}
