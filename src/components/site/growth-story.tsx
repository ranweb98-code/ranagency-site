"use client"

import { useMemo, useRef, useState } from "react"
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { Reveal } from "@/components/motion/reveal"
import { BENEFITS, clamp01, formatAmount } from "@/components/site/growth-data"
import { Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"
import { cn } from "@/lib/utils"

const BARS = 13
// A curve that starts low and keeps climbing; it illustrates, it is not data.
// Whole percents, so the server and the browser print the very same style.
const HEIGHTS = Array.from({ length: BARS }, (_, i) =>
  Math.round((0.14 + 0.86 * Math.pow((i + 1) / BARS, 1.6)) * 100),
)

// How the card's scroll progress is shared out: the counter and bars run
// first, then the benefits light up one by one as they arrive on screen.
const COUNT_END = 0.46
const LIT_FROM = 0.6
const LIT_STEP = 0.1

function useMonths() {
  return useMemo(() => {
    const now = new Date()
    return Array.from({ length: BARS }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (BARS - 1 - i), 1)
      return d.toLocaleDateString("he-IL", { month: "short", year: "numeric" })
    })
  }, [])
}

/* The phone version of the growth section. The desktop one pins the page for
 * a long scroll; on a phone that pin was easy to scroll straight past and cost
 * about two screens. This one is a single dark card that plays as it crosses
 * the screen: the counter counts up, the bars rise one by one, and the four
 * benefits switch on in turn. Nothing is pinned, so it works the same on every
 * phone and the page stays short.
 */
export function GrowthStory({ className }: { className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const months = useMonths()
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ["start 88%", "end 64%"] })

  const count = useTransform(scrollYProgress, (p) => (reduced ? 1 : clamp01(p / COUNT_END)))
  const amount = useTransform(count, formatAmount)
  const month = useTransform(count, (v) => months[Math.round(v * (BARS - 1))] ?? months[0])

  const [lit, setLit] = useState(0)
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setLit(BENEFITS.filter((_, i) => p >= LIT_FROM + i * LIT_STEP).length)
  })
  const litCount = reduced ? BENEFITS.length : lit

  return (
    <div className={className}>
      <Reveal className="mb-6 px-1">
        <Tag>מה קורה כשעובדים איתנו</Tag>
        <Heading lead="בונים אוטומציות" faded="שמגדילות את העסק שלכם" size="h3" className="mt-4" />
      </Reveal>

      <div ref={cardRef} className="n-card-dark relative overflow-hidden px-5 pb-6 pt-6">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-28 start-[-3rem] size-72 rounded-full bg-ran-brand/30 blur-3xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-32 end-[-4rem] size-72 rounded-full bg-ran-brand/15 blur-3xl"
        />

        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-white/55">החיסכון שלך</p>
            <motion.p
              dir="ltr"
              className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium tabular-nums text-white/85 ring-1 ring-white/10"
            >
              {month}
            </motion.p>
          </div>

          <div dir="ltr" className="mt-3 flex items-baseline gap-2">
            <span className="text-[1.6rem] font-semibold text-ran-brand-hi">₪</span>
            <motion.p
              className="whitespace-nowrap bg-gradient-to-b from-white to-white/60 bg-clip-text font-medium tabular-nums leading-none tracking-[-0.04em] text-transparent"
              style={{ fontSize: "clamp(3.1rem, 17vw, 4.4rem)" }}
            >
              {amount}
            </motion.p>
          </div>

          <div dir="ltr" className="mt-7 flex h-[128px] items-end gap-[5px]">
            {HEIGHTS.map((height, index) => (
              <Bar key={index} count={count} index={index} height={height} />
            ))}
          </div>
          <div dir="ltr" className="mt-2.5 flex justify-between text-[11px] font-medium tabular-nums text-white/35">
            <span>{months[0]}</span>
            <span>{months[BARS - 1]}</span>
          </div>
          <p className="mt-4 text-[11.5px] text-white/35">להמחשה בלבד, לא נתון אמיתי של לקוח.</p>
        </div>

        <ul className="relative mt-7 flex flex-col gap-5 border-t border-white/10 pt-7">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon
            const on = index < litCount
            return (
              <li
                key={benefit.title}
                className={cn(
                  "flex items-start gap-3.5 transition-[opacity,translate] duration-500 motion-reduce:transition-none",
                  on ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-35",
                )}
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl transition-[background-color,box-shadow,color] duration-500 motion-reduce:transition-none",
                    on
                      ? "bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_0_0_5px_rgba(242,73,28,0.14),0_12px_22px_-8px_rgba(242,73,28,0.9)]"
                      : "bg-white/[0.07] text-white/45",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[16.5px] font-medium leading-snug tracking-[-0.01em] text-white">{benefit.title}</p>
                  <p className="mt-1 text-[13.5px] leading-[1.65] text-white/60">{benefit.description}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="relative mt-8">
          <PillLink href="#contact" variant="brand" arrow className="w-full">
            קבעו ייעוץ חינם
          </PillLink>
        </div>
      </div>
    </div>
  )
}

function Bar({ count, index, height }: { count: MotionValue<number>; index: number; height: number }) {
  // Bar `index` is full once the count has passed it.
  const reach = useTransform(count, (v) => clamp01(v * BARS - index))
  return (
    <div className="relative h-full flex-1">
      <div
        className="absolute inset-x-0 bottom-0 rounded-[7px] bg-white/[0.07]"
        style={{ height: `${height}%` }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 origin-bottom rounded-[7px] bg-gradient-to-t from-ran-brand-lo via-ran-brand to-ran-brand-hi shadow-[0_-8px_20px_-8px_rgba(242,73,28,0.75)]"
        style={{ height: `${height}%`, scaleY: reach }}
      />
    </div>
  )
}
