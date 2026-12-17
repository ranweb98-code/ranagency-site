"use client"

import { useId, useMemo, useRef, useState } from "react"
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { Reveal } from "@/components/motion/reveal"
import {
  BENEFITS,
  CHART_ACCENT,
  CHART_H,
  CHART_W,
  CURVE_AREA_D,
  CURVE_D,
  MONTH_COUNT,
  clamp01,
  cubicPoint,
  formatAmount,
} from "@/components/site/growth-data"
import { Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"
import { cn } from "@/lib/utils"

// The pin's scroll, shared out: the sum counts for the first 86 percent and the
// last bit holds the finished number before the page moves on. The four
// benefits take a quarter each, one at a time.
const COUNT_END = 0.86

function useMonths() {
  return useMemo(() => {
    const now = new Date()
    return Array.from({ length: MONTH_COUNT }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (MONTH_COUNT - 1 - i), 1)
      return d.toLocaleDateString("he-IL", { month: "short", year: "numeric" })
    })
  }, [])
}

/* The phone version of the growth section: the page holds still on one small
 * card while you scroll, the sum counts up and the bars rise, and the page only
 * moves on once the sum has reached its end. One benefit at a time takes the
 * lower half of the card, in big type. The card is short on purpose, so the
 * grey canvas stays visible above and below it.
 *
 * The pin is a plain `position: sticky` inside a tall wrapper (no ancestor
 * clips it), with the card centred in `100svh` so it does not jump when the
 * phone's address bar slides away. With reduced motion the pin is off and the
 * benefits sit in a normal list under the finished number.
 */
export function GrowthStory({ className }: { className?: string }) {
  const pinRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const months = useMonths()
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] })

  const count = useTransform(scrollYProgress, (p) => (reduced ? 1 : clamp01(p / COUNT_END)))
  const amount = useTransform(count, formatAmount)
  const month = useTransform(count, (v) => months[Math.round(v * (MONTH_COUNT - 1))] ?? months[0])

  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(BENEFITS.length - 1, Math.max(0, Math.floor(p * BENEFITS.length))))
  })

  return (
    <div className={className}>
      <Reveal className="mb-5 px-1">
        <Tag>מה קורה כשעובדים איתנו</Tag>
        <Heading lead="בונים אוטומציות" faded="שמגדילות את העסק שלכם" size="h3" className="mt-4" />
      </Reveal>

      <div ref={pinRef} className="relative h-[220vh] motion-reduce:h-auto">
        <div className="sticky top-0 flex h-[100svh] items-center pb-6 pt-[5.5rem] motion-reduce:static motion-reduce:h-auto motion-reduce:py-0">
          <div className="n-card-dark relative w-full overflow-hidden px-5 pb-6 pt-5">
            <span
              aria-hidden
              className="pointer-events-none absolute -top-24 start-[-3rem] size-64 rounded-full bg-ran-brand/30 blur-3xl"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-28 end-[-4rem] size-64 rounded-full bg-ran-brand/15 blur-3xl"
            />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-semibold text-white/60">החיסכון שלך · להמחשה בלבד</p>
                <motion.p
                  dir="ltr"
                  className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium tabular-nums text-white/90 ring-1 ring-white/10"
                >
                  {month}
                </motion.p>
              </div>

              <div dir="ltr" className="mt-2 flex items-baseline gap-2">
                <span className="text-[1.9rem] font-semibold text-ran-brand-hi">₪</span>
                <motion.p
                  className="whitespace-nowrap bg-gradient-to-b from-white to-white/65 bg-clip-text font-medium tabular-nums leading-none tracking-[-0.04em] text-transparent"
                  style={{ fontSize: "clamp(3.6rem, 21vw, 5.2rem)" }}
                >
                  {amount}
                </motion.p>
              </div>

              <div dir="ltr" className="mt-4">
                <CurveChart count={count} />
              </div>
              <div dir="ltr" className="mt-1.5 flex justify-between text-[12px] font-medium tabular-nums text-white/40">
                <span>{months[0]}</span>
                <span>{months[MONTH_COUNT - 1]}</span>
              </div>
            </div>

            <div className="relative mt-5 border-t border-white/10 pt-5">
              {/* four short ticks: which benefit is on, out of four */}
              <div className="mb-4 flex items-center gap-1.5 motion-reduce:hidden" aria-hidden>
                {BENEFITS.map((benefit, index) => (
                  <span
                    key={benefit.title}
                    className={cn(
                      "h-1.5 rounded-full transition-[width,background-color] duration-300",
                      index === active ? "w-8 bg-ran-brand" : "w-1.5 bg-white/25",
                    )}
                  />
                ))}
              </div>

              {/* one benefit at a time, stacked in one cell so the card never
                  changes height; with reduced motion they become a plain list */}
              <ul className="grid gap-5 [&>*]:[grid-area:1/1] motion-reduce:[&>*]:[grid-area:auto]">
                {BENEFITS.map((benefit, index) => {
                  const Icon = benefit.icon
                  const on = index === active
                  return (
                    <li
                      key={benefit.title}
                      aria-hidden={!on}
                      className={cn(
                        "flex items-start gap-4 transition-[opacity,translate] duration-500 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
                        on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
                      )}
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_0_0_5px_rgba(242,73,28,0.14),0_12px_22px_-8px_rgba(242,73,28,0.9)]">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[21px] font-medium leading-snug tracking-[-0.015em] text-white">
                          {benefit.title}
                        </p>
                        <p className="mt-1.5 text-[16px] leading-[1.6] text-white/75">{benefit.description}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Reveal className="mt-5 flex justify-center">
        <PillLink href="#contact" variant="dark" arrow>
          קבעו ייעוץ חינם
        </PillLink>
      </Reveal>
    </div>
  )
}

/* The line chart from before: one hand-drawn curve that draws itself in with
 * the count, a faint area under it, and a marker riding the leading edge. The
 * marker position is the textbook cubic point, computed from the count, so no
 * DOM measuring happens while scrolling. */
function CurveChart({ count }: { count: MotionValue<number> }) {
  const clipId = useId()
  const ref = useRef<SVGSVGElement>(null)
  // the pulse loops forever, so freeze it while the card is off screen
  const inView = useInView(ref, { margin: "200px" })
  const dotX = useTransform(count, (t) => cubicPoint(t).x)
  const dotY = useTransform(count, (t) => cubicPoint(t).y)
  const fillWidth = useTransform(count, (t) => t * CHART_W)

  return (
    <svg ref={ref} viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="h-auto w-full overflow-visible" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <motion.rect x={0} y={0} height={CHART_H} style={{ width: fillWidth }} />
        </clipPath>
      </defs>

      {/* area under the drawn part, revealed by the same clip as the line */}
      <path d={CURVE_AREA_D} fill={CHART_ACCENT} opacity={0.14} clipPath={`url(#${clipId})`} />

      {/* the whole path, faint, so you can see where it is going */}
      <path d={CURVE_D} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={2.5} strokeLinecap="round" />

      <motion.path
        d={CURVE_D}
        fill="none"
        stroke={CHART_ACCENT}
        strokeWidth={3}
        strokeLinecap="round"
        style={{ pathLength: count }}
      />

      <motion.circle
        cx={dotX}
        cy={dotY}
        r={9}
        fill={CHART_ACCENT}
        initial={{ opacity: 0.35 }}
        animate={inView ? { r: [9, 18], opacity: [0.35, 0] } : undefined}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
      />
      <motion.circle cx={dotX} cy={dotY} r={5.5} fill={CHART_ACCENT} stroke="#fff" strokeWidth={2.5} />
    </svg>
  )
}
