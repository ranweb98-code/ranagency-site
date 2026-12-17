"use client"

import { useId, useMemo, useRef } from "react"
import { motion, useInView, useScroll, useTransform, type MotionValue } from "motion/react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"
import { BENEFITS, MONTH_COUNT, clamp01, formatAmount } from "@/components/site/growth-data"
import { GrowthStory } from "@/components/site/growth-story"
import { Heading, Tag } from "@/components/site/kit"
import { SectionContainer } from "@/components/site/section-container"

function useMonthLabels(count: number) {
  return useMemo(() => {
    const now = new Date()
    const months: string[] = []
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push(d.toLocaleDateString("en-US", { month: "short", year: "numeric" }))
    }
    return months
  }, [count])
}

export function GrowthTimelineSection() {
  const pinRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ["start start", "end end"],
  })
  // The number/month read straight off raw scrollYProgress rather than a
  // smoothed value: a spring here would still be visibly short of "done"
  // when the pin releases on a fast flick (confirmed — even a ~150ms-settle
  // spring undershot). The chart's decorative pulse is the only thing with
  // any lag tolerance, and it doesn't need scroll-derived smoothing at all
  // now — see the note on GrowthChart's own independent ping loop.
  const months = useMonthLabels(MONTH_COUNT)
  const activeIndex = useTransform(scrollYProgress, (p) => clamp01(p) * (MONTH_COUNT - 1))
  const amount = useTransform(scrollYProgress, formatAmount)

  return (
    // NOTE: no `overflow-hidden` here — it breaks `position: sticky` on the
    // pinned panel below (an ancestor with overflow other than visible
    // constrains the sticky containing block). Inner elements clip themselves.
    <section className="relative">
      {/* phone: no pin. A dark story card whose counter, bars and benefit list
          follow the card's own position on screen (see growth-story.tsx). */}
      <GrowthStory className="md:hidden" />

      {/* md and up: the pinned chart beside the benefits */}
      <div ref={pinRef} className="relative hidden h-[280vh] md:block">
        <div className="sticky top-0 flex h-[100dvh] items-center pt-20">
          <SectionContainer className="w-full">
            <div dir="ltr" className="grid items-center gap-12 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-20">
              <div className="flex justify-center md:justify-start">
                <GrowthChart progress={scrollYProgress} activeIndex={activeIndex} amount={amount} months={months} />
              </div>

              {/* value proposition: stays fixed for the whole pin */}
              <div dir="rtl">
                <Reveal>
                  <BenefitsPanel />
                </Reveal>
              </div>
            </div>
          </SectionContainer>
        </div>
      </div>
    </section>
  )
}

function BenefitsPanel() {
  return (
    <div className="max-w-xl">
      <BenefitsIntro />
      <div className="mt-3">
        <BenefitsDetails />
      </div>
    </div>
  )
}

function BenefitsIntro() {
  return (
    <div>
      <Tag>מה קורה כשעובדים איתנו</Tag>
      <Heading
        lead="בונים אוטומציות שמגדילות את העסק,"
        faded="בזמן שאתם מתמקדים במה שחשוב"
        size="h3"
        className="mt-5"
      />
    </div>
  )
}

function BenefitsDetails() {
  return (
    <div>
      <p className="leading-relaxed text-ran-text-on-light-muted" style={{ fontSize: "var(--text-body-lg)" }}>
        עוזרים לעסקים לחסוך זמן, להגדיל הכנסות ולהרחיב את הפעילות עם מערכות AI חכמות שנבנות בדיוק לפי הצורך שלכם.
      </p>
      <RevealGroup className="mt-6 grid gap-5 sm:grid-cols-2">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon
          return (
            <RevealItem key={benefit.title} className="flex gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-bold text-ran-text-on-light">{benefit.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ran-text-on-light-muted">{benefit.description}</p>
              </div>
            </RevealItem>
          )
        })}
      </RevealGroup>
    </div>
  )
}

// ── Growth chart ────────────────────────────────────────────────────────
// Replaces the old vertical ticking-month list + triple-concentric-circle
// badge with one thing: a line chart that draws itself in as you scroll,
// with a live marker riding its leading edge. Same idea as before (scroll
// progress = money saved), different, more literal visual — the shape of
// the line does the "growth" storytelling instead of a separate icon badge.
//
// The curve is one hand-authored cubic bezier, not real per-month data (the
// old ticking list wasn't either — it was decorative). Because it's a single
// bezier, the marker's position can be computed with the textbook cubic
// point formula instead of a DOM `getPointAtLength()` read every frame —
// keeps the whole thing on pure Motion values with no React re-renders per
// scroll tick, matching how the rest of this file already treats scroll perf
// as something to protect deliberately, not incidentally.
const CHART_W = 400
const CHART_H = 150
const CURVE_P0 = { x: 6, y: 130 }
const CURVE_P1 = { x: 150, y: 116 }
const CURVE_P2 = { x: 270, y: 34 }
const CURVE_P3 = { x: 394, y: 12 }
const CURVE_D = `M${CURVE_P0.x},${CURVE_P0.y} C${CURVE_P1.x},${CURVE_P1.y} ${CURVE_P2.x},${CURVE_P2.y} ${CURVE_P3.x},${CURVE_P3.y}`
const CURVE_AREA_D = `${CURVE_D} L${CURVE_P3.x},${CHART_H} L${CURVE_P0.x},${CHART_H} Z`
const CHART_ACCENT = "#f2491c" // the site accent: one colour for emphasis everywhere

function cubicPoint(t: number) {
  const u = 1 - t
  const b0 = u * u * u
  const b1 = 3 * u * u * t
  const b2 = 3 * u * t * t
  const b3 = t * t * t
  return {
    x: b0 * CURVE_P0.x + b1 * CURVE_P1.x + b2 * CURVE_P2.x + b3 * CURVE_P3.x,
    y: b0 * CURVE_P0.y + b1 * CURVE_P1.y + b2 * CURVE_P2.y + b3 * CURVE_P3.y,
  }
}

function GrowthChart({
  progress,
  activeIndex,
  amount,
  months,
}: {
  progress: MotionValue<number>
  activeIndex: MotionValue<number>
  amount: MotionValue<string>
  months: string[]
}) {
  const clipId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  // This section stays mounted for the rest of the session once scrolled
  // past, so an unconditional `repeat: Infinity` ping below would keep
  // animating forever in the background — freeze it off-screen instead,
  // same discipline this file already applied to the old badge.
  const inView = useInView(wrapRef, { margin: "200px" })

  const clamped = useTransform(progress, clamp01)
  const dotX = useTransform(clamped, (t) => cubicPoint(t).x)
  const dotY = useTransform(clamped, (t) => cubicPoint(t).y)
  const fillWidth = useTransform(clamped, (t) => t * CHART_W)
  const currentMonth = useTransform(activeIndex, (i) => {
    const idx = Math.round(Math.min(months.length - 1, Math.max(0, i)))
    return months[idx] ?? months[0]
  })

  return (
    <div
      ref={wrapRef}
      className="n-card w-full max-w-md p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
          החיסכון שלך
        </p>
        <motion.p className="text-xs font-medium tabular-nums text-ran-text-on-light-muted">
          {currentMonth}
        </motion.p>
      </div>

      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-lg font-bold text-ran-text-on-light-muted">₪</span>
        <motion.p
          className="whitespace-nowrap font-medium tabular-nums tracking-[-0.03em] text-ran-text-on-light"
          style={{ fontSize: "clamp(2rem, 1.3rem + 3.2vw, 3.25rem)" }}
        >
          {amount}
        </motion.p>
      </div>

      <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="mt-5 h-auto w-full overflow-visible">
        <defs>
          <clipPath id={clipId}>
            <motion.rect x={0} y={0} height={CHART_H} style={{ width: fillWidth }} />
          </clipPath>
        </defs>

        {/* filled area, revealed left-to-right by the same clip that reveals the line */}
        <path d={CURVE_AREA_D} fill={CHART_ACCENT} opacity={0.06} clipPath={`url(#${clipId})`} />

        {/* full-length neutral rail, so the un-drawn portion of the curve is still legible as "where this is going" */}
        <path d={CURVE_D} fill="none" stroke="var(--border-subtle)" strokeWidth={2} strokeLinecap="round" />

        {/* the drawn-in portion, tracking scroll progress exactly like process-section's rail fill */}
        <motion.path
          d={CURVE_D}
          fill="none"
          stroke={CHART_ACCENT}
          strokeWidth={2}
          strokeLinecap="round"
          style={{ pathLength: clamped }}
        />

        {/* live marker riding the leading edge */}
        <motion.circle
          cx={dotX}
          cy={dotY}
          r={9}
          fill={CHART_ACCENT}
          initial={{ opacity: 0.3 }}
          animate={inView ? { r: [9, 17], opacity: [0.3, 0] } : undefined}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.circle
          cx={dotX}
          cy={dotY}
          r={4.5}
          fill={CHART_ACCENT}
          stroke="var(--surface-raised)"
          strokeWidth={2}
        />
      </svg>
    </div>
  )
}
