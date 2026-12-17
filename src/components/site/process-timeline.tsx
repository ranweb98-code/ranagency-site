"use client"

import { useRef, useState, type CSSProperties } from "react"
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"

import { Reveal } from "@/components/motion/reveal"
import { PROCESS_STEPS as steps } from "@/components/site/process-steps"
import { cn } from "@/lib/utils"

const NODE = 44

/* The piece of rail between one node and the next. Its orange fill follows the
 * scroll line, so it is full exactly when the line reaches the next node,
 * however tall each step turns out to be. */
function Segment({
  listRef,
  index,
  progress,
  reduced,
}: {
  listRef: React.RefObject<HTMLOListElement | null>
  index: number
  progress: MotionValue<number>
  reduced: boolean
}) {
  const fill = useTransform(progress, (p) => {
    const list = listRef.current
    if (!list) return 0
    const from = (list.children[index] as HTMLElement | undefined)?.offsetTop
    const to = (list.children[index + 1] as HTMLElement | undefined)?.offsetTop
    if (from === undefined || to === undefined) return 0
    return Math.min(1, Math.max(0, (p * list.offsetHeight - (from + NODE / 2)) / Math.max(1, to - from)))
  })
  return (
    <>
      <span
        aria-hidden
        className="absolute -bottom-[22px] start-[21px] top-[22px] w-[2px] rounded-full bg-white/12"
      />
      <motion.span
        aria-hidden
        style={{ scaleY: reduced ? 1 : fill }}
        className="absolute -bottom-[22px] start-[21px] top-[22px] w-[2px] origin-top rounded-full bg-gradient-to-b from-ran-brand-hi to-ran-brand shadow-[0_0_12px_rgba(242,73,28,0.8)]"
      />
    </>
  )
}

/* The phone version of the process: one black card with a rail that fills
 * orange as you scroll down it, and each step lighting up when the line
 * reaches it. The rail is tied to scroll position, not to a pinned section, so
 * it moves on any phone with no extra scroll distance.
 */
export function ProcessTimeline({ className }: { className?: string }) {
  const listRef = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()
  const [reached, setReached] = useState(-1)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 64%", "end 64%"],
  })

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const list = listRef.current
    if (!list) return
    const y = p * list.offsetHeight
    let index = -1
    Array.from(list.children).forEach((item, i) => {
      if ((item as HTMLElement).offsetTop + NODE / 2 <= y) index = i
    })
    setReached(index)
  })

  const lit = (index: number) => reduced || reached >= index

  return (
    <Reveal className={className}>
      <div className="n-card-dark relative overflow-hidden px-5 pb-3 pt-7">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 start-[-4rem] size-60 rounded-full bg-ran-brand/25 blur-3xl"
        />
        <ol ref={listRef} className="relative">
          {steps.map((step, index) => {
            const Icon = step.icon
            const on = lit(index)
            const last = index === steps.length - 1
            return (
              <li
                key={step.title}
                data-lit={on}
                className="relative flex gap-4 pb-8 last:pb-4"
                style={{ "--i": index } as CSSProperties}
              >
                {!last && <Segment listRef={listRef} index={index} progress={scrollYProgress} reduced={!!reduced} />}
                <span
                  className={cn(
                    "relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full ring-4 ring-[#151515] transition-[background-color,color,box-shadow,scale] duration-500 motion-reduce:transition-none",
                    on
                      ? "scale-100 bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_0_0_6px_rgba(242,73,28,0.16),0_12px_22px_-8px_rgba(242,73,28,0.9)]"
                      : "scale-90 bg-[#262626] text-white/45",
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden />
                </span>

                <div
                  className={cn(
                    "min-w-0 flex-1 pt-0.5 transition-[opacity,translate] duration-500 motion-reduce:transition-none",
                    on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-40",
                  )}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[17px] font-medium leading-[1.3] tracking-[-0.015em] text-white">
                      {step.title}
                    </h3>
                    <span
                      dir="ltr"
                      className={cn(
                        "shrink-0 text-[13px] font-medium tabular-nums transition-colors duration-500",
                        on ? "text-ran-brand-hi" : "text-white/30",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-[1.7] text-white/60">{step.description}</p>
                  {last && (
                    <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3 py-1.5 text-[12.5px] font-medium text-white/85 ring-1 ring-white/10">
                      <span aria-hidden className="size-1.5 rounded-full bg-ran-brand shadow-[0_0_8px_var(--brand)]" />
                      בדרך כלל באוויר תוך 3 עד 7 ימי עבודה
                    </span>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </Reveal>
  )
}
