"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SectionContainer } from "@/components/site/section-container"
import { cn } from "@/lib/utils"

interface HearAgent {
  id: string
  title: string
  voice: string
  /** One-line summary of what the agent does for the business. */
  does: string
  /** Illustrative exchange shown as the transcript. Not a recording. */
  transcript: { from: "caller" | "agent"; text: string }[]
  /** Transparent cut-out used in the line-up. */
  cutout: string
  /** Opaque first frame of the clip, shown on the stage until it plays. */
  still: string
  /** Wave-hello clip (public/videos/agents). Falls back to the still if the
   *  file is missing. */
  video: string
  /** Real voice recording in public/audio/. Leave undefined until it exists:
   *  the button then reads "בקרוב" and stays disabled. */
  audioSrc?: string
}

// No audio exists yet and none is generated until Ran approves. Add the file to
// public/audio/ and set audioSrc to switch a character on.
const AGENTS: HearAgent[] = [
  {
    id: "dental",
    title: "מזכירת מרפאת שיניים",
    voice: "קול נשי",
    does: "קובעת ומזיזה תורים, עונה על מחירים והכנה לטיפול, ושולחת תזכורת.",
    transcript: [
      { from: "caller", text: "אני צריכה להזיז את התור של מחר." },
      { from: "agent", text: "מצאתי, מחר ב-11:00. פנוי ביום חמישי ב-16:00, מתאים?" },
      { from: "caller", text: "כן, חמישי." },
    ],
    cutout: "/images/agents/dental-cutout.webp",
    still: "/images/agents/dental-still.jpg",
    video: "/videos/agents/dental-wave.mp4",
  },
  {
    id: "contractor",
    title: "מזכיר של שיפוצניק",
    voice: "קול גברי",
    does: "אוסף פרטי עבודה וכתובת, קובע ביקור להצעת מחיר ומסמן תקלות דחופות.",
    transcript: [
      { from: "caller", text: "יש לי נזילה מתחת לכיור, אפשר שמישהו יבוא?" },
      { from: "agent", text: "בטח. באיזו עיר ומה הכתובת?" },
      { from: "agent", text: "יש ביקור פנוי מחר ב-10:00 או ב-15:30." },
    ],
    cutout: "/images/agents/contractor-cutout.webp",
    still: "/images/agents/contractor-still.jpg",
    video: "/videos/agents/contractor-wave.mp4",
  },
]

const BARS = [
  0.3, 0.55, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35, 0.7, 0.45, 0.85, 0.5, 0.3, 0.65, 0.9, 0.55, 0.4,
  0.75, 0.5, 0.3, 0.6, 0.8, 0.45, 0.35,
]

const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.9 } as const
// The fly-in from the line-up to the stage: slower and softer than the entrance.
const MORPH = { layout: { type: "spring", stiffness: 150, damping: 24, mass: 1 } } as const

/* ------------------------------------------------------------------ */
/* Line-up                                                             */
/* ------------------------------------------------------------------ */

function Lineup({
  agents,
  hidden,
  onOpen,
  reduced,
}: {
  agents: HearAgent[]
  hidden: boolean
  onOpen: (id: string) => void
  reduced: boolean
}) {
  const row = useRef<HTMLUListElement>(null)
  const [overflow, setOverflow] = useState(false)

  // Arrows only appear when the row is wider than its box.
  useEffect(() => {
    const el = row.current
    if (!el) return
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 4)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [agents.length])

  const nudge = (dir: 1 | -1) =>
    row.current?.scrollBy({ left: dir * 280, behavior: "smooth" })

  return (
    <motion.div
      className="relative flex min-h-[32rem] items-center justify-center"
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={{ duration: hidden ? 0.25 : 0.4, delay: hidden ? 0 : 0.15 }}
      style={{ pointerEvents: hidden ? "none" : "auto" }}
      aria-hidden={hidden}
    >
      {overflow && (
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="הבא"
          className="absolute end-0 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light md:flex"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      )}
      <ul
        ref={row}
        className="flex w-max max-w-full snap-x items-end overflow-x-auto px-4 pb-2 pt-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="הסוכנים"
      >
        {agents.map((agent, i) => (
          <motion.li
            key={agent.id}
            className="relative w-[min(52vw,300px)] shrink-0 snap-center md:w-[clamp(210px,23vw,310px)] [&:not(:first-child)]:-ms-14 md:[&:not(:first-child)]:-ms-28"
            initial={reduced ? false : { opacity: 0, y: 56, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ ...SPRING, delay: i * 0.07 }}
            whileHover={reduced ? undefined : { y: -8 }}
            style={{ zIndex: agents.length - i }}
          >
            <motion.div
              layoutId={`fig-${agent.id}`}
              transition={MORPH}
              className="relative aspect-[3/4] w-full"
            >
              {/* soft floor shadow so the line-up stands on something */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-[20%] bottom-[1.5%] h-4 rounded-[50%] bg-black/[0.12] blur-md"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed-ratio cut-out, no srcset needed */}
              <img
                src={agent.cutout}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              />
              {/* hit area: just the figure, so overlapping neighbours stay clickable */}
              <button
                type="button"
                onClick={() => onOpen(agent.id)}
                aria-label={`${agent.title}. לחצו להכיר`}
                className="group absolute inset-y-0 inset-x-[20%] cursor-pointer rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ran-text-on-light/40"
              />
            </motion.div>
            <p className="pointer-events-none mt-3 text-center text-sm font-bold text-ran-text-on-light">
              {agent.title}
            </p>
            <p className="pointer-events-none text-center text-xs text-ran-text-on-light-muted">
              {agent.voice}
            </p>
          </motion.li>
        ))}
      </ul>
      {overflow && (
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="הקודם"
          className="absolute start-0 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light md:flex"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      )}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Stage: the opened character                                         */
/* ------------------------------------------------------------------ */

/**
 * The wave clip is painted onto a canvas instead of showing a <video> in the
 * page. A visible video element can be promoted to a hardware overlay by the
 * browser, and a stray dark sliver at its edge shows up on screen but not in a
 * screenshot. A canvas is an ordinary layer and has no such edge.
 */
function StageCharacter({
  agent,
  layoutId,
  autoplayDelay,
  reduced,
}: {
  agent: HearAgent
  layoutId?: string
  autoplayDelay: number
  reduced: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const raf = useRef(0)

  const paint = useCallback(() => {
    const c = canvas.current
    const v = video.current
    if (!c || !v || v.readyState < 2) return
    const w = Math.round(c.clientWidth * window.devicePixelRatio)
    const h = Math.round(c.clientHeight * window.devicePixelRatio)
    if (w === 0 || h === 0) return
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    const ctx = c.getContext("2d")
    if (!ctx) return
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(v, 0, 0, w, h)
  }, [])

  // Repaints the canvas for every video frame while the clip plays.
  const loop = useRef<() => void>(() => undefined)
  useEffect(() => {
    const tick = () => {
      paint()
      const v = video.current
      if (!v || v.paused || v.ended) return
      if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(tick)
      else raf.current = requestAnimationFrame(tick)
    }
    loop.current = tick
  }, [paint])

  const play = useCallback(() => {
    const v = video.current
    if (!v) return
    v.currentTime = 0
    void v.play().catch(() => undefined)
  }, [])

  useEffect(() => {
    if (reduced) return
    const t = window.setTimeout(play, autoplayDelay)
    const v = video.current
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(raf.current)
      v?.pause()
    }
  }, [play, autoplayDelay, reduced])

  // Keep the canvas sharp if the window is resized while the clip is paused.
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ro = new ResizeObserver(paint)
    ro.observe(c)
    return () => ro.disconnect()
  }, [paint])

  return (
    <motion.div
      layoutId={layoutId}
      transition={MORPH}
      className="relative mx-auto aspect-[3/4] w-full max-w-[260px] md:max-w-[330px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-ratio art, no srcset needed */}
      <img
        src={agent.still}
        alt={agent.title}
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 h-full w-full cursor-pointer"
        onClick={play}
      />
      {/* Source for the canvas. Tiny and invisible; it never shows itself. */}
      <video
        ref={video}
        src={agent.video}
        muted
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        onPlay={() => loop.current()}
        onSeeked={paint}
        onLoadedData={paint}
        onEnded={paint}
        className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0"
      />
    </motion.div>
  )
}

function Stage({
  agent,
  index,
  total,
  morph,
  reduced,
  onClose,
  onStep,
}: {
  agent: HearAgent
  index: number
  total: number
  morph: boolean
  reduced: boolean
  onClose: () => void
  onStep: (dir: 1 | -1) => void
}) {
  const audio = useRef<HTMLAudioElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const ready = Boolean(agent.audioSrc)

  // Once the figure has settled, scroll just far enough that the whole stage is
  // on screen, never past the section heading.
  useEffect(() => {
    if (!morph) return
    const t = window.setTimeout(() => {
      const el = root.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const overflow = r.bottom - (window.innerHeight - 24)
      if (overflow > 0) {
        window.scrollBy({ top: Math.min(overflow, Math.max(r.top - 90, 0)), behavior: "smooth" })
      }
    }, 650)
    return () => window.clearTimeout(t)
  }, [morph])

  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play()
    else el.pause()
  }

  return (
    <div ref={root} className="relative col-start-1 row-start-1 flex min-h-[32rem] flex-col justify-center">
      <button
        type="button"
        onClick={onClose}
        autoFocus
        className="mb-4 inline-flex items-center gap-2 self-start rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised px-4 py-2 text-sm font-semibold text-ran-text-on-light transition hover:scale-[1.03]"
      >
        <X className="h-4 w-4" aria-hidden />
        כל הסוכנים
      </button>

      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <StageCharacter
          key={agent.id}
          agent={agent}
          layoutId={morph ? `fig-${agent.id}` : undefined}
          autoplayDelay={morph ? 380 : 120}
          reduced={reduced}
        />

        <motion.div
          key={`${agent.id}-text`}
          className="text-right"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: morph ? 0.22 : 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
            {agent.voice}
          </p>
          <h3
            className="mt-2 font-extrabold text-ran-text-on-light"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.025em", lineHeight: 1.1 }}
          >
            {agent.title}
          </h3>
          <p
            className="mt-3 max-w-md text-ran-text-on-light-muted"
            style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}
          >
            {agent.does}
          </p>

          <div
            className="mt-6 flex items-center gap-4 rounded-2xl border border-ran-glass-border-light bg-ran-surface-light-raised p-3"
            dir="ltr"
          >
            <button
              type="button"
              onClick={toggle}
              disabled={!ready}
              aria-label={playing ? "השהה" : "שמע אותי"}
              className={cn(
                "flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ran-text-on-light px-5 text-sm font-bold text-white transition-transform",
                ready ? "hover:scale-105" : "cursor-not-allowed opacity-40",
              )}
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
              <span dir="rtl">{ready ? "שמע אותי" : "בקרוב"}</span>
            </button>

            <div className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden>
              {BARS.map((h, i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-ran-text-on-light"
                  style={{ height: `${h * 100}%`, opacity: ready ? 1 : 0.25 }}
                  animate={playing ? { scaleY: [1, 0.35, 1] } : { scaleY: 1 }}
                  transition={
                    playing
                      ? { duration: 0.9 + (i % 5) * 0.12, repeat: Infinity, ease: "easeInOut", delay: i * 0.04 }
                      : { duration: 0.3 }
                  }
                />
              ))}
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-sm" aria-label="דוגמה לשיחה">
            {agent.transcript.map((line, i) => (
              <li
                key={i}
                className={cn(
                  "w-fit max-w-md rounded-xl px-3 py-2 leading-relaxed",
                  line.from === "agent"
                    ? "bg-ran-text-on-light text-white"
                    : "border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light-muted",
                )}
              >
                {line.text}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ran-text-on-light-muted">תמלול להמחשה. ההקלטה האמיתית תתווסף בקרוב.</p>

          {agent.audioSrc && (
            <audio
              ref={audio}
              src={agent.audioSrc}
              preload="none"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
            />
          )}
        </motion.div>
      </div>

      {total > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onStep(-1)}
            disabled={index === 0}
            aria-label="הקודם"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light transition disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
          <div className="flex items-center gap-2" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-2 rounded-full bg-ran-text-on-light transition-all",
                  i === index ? "w-6" : "w-2 opacity-25",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => onStep(1)}
            disabled={index === total - 1}
            aria-label="הבא"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light transition disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function HearAgentsSection() {
  const reduced = useReducedMotion() ?? false
  const [openId, setOpenId] = useState<string | null>(null)
  // Only the first open flies out of the line-up. Stepping to a neighbour just
  // swaps the stage, so the figure doesn't cross the page from the row.
  const [morph, setMorph] = useState(true)

  const index = AGENTS.findIndex((a) => a.id === openId)
  const open = index >= 0 ? AGENTS[index] : null

  const close = useCallback(() => setOpenId(null), [])
  const step = useCallback(
    (dir: 1 | -1) => {
      const next = AGENTS[index + dir]
      if (!next) return
      setMorph(false)
      setOpenId(next.id)
    },
    [index],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      if (e.key === "ArrowLeft") step(1)
      if (e.key === "ArrowRight") step(-1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, close, step])

  return (
    <section id="hear" className="bg-ran-surface-light py-24 md:py-28">
      <SectionContainer>
        <Reveal className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
            שמעו אותם
          </p>
          <h2
            className="font-extrabold text-ran-text-on-light"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.025em", lineHeight: 1.1 }}
          >
            הכירו את הסוכנים
          </h2>
          <p className="text-ran-text-on-light-muted" style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}>
            כל דמות היא קול אחד של סוכן אמיתי. לחצו על דמות כדי להכיר אותה.
          </p>
        </Reveal>

        <div className="grid">
          <div className="col-start-1 row-start-1">
            <Lineup
              agents={AGENTS}
              hidden={open !== null}
              onOpen={(id) => {
                setMorph(true)
                setOpenId(id)
              }}
              reduced={reduced}
            />
          </div>
          {open && (
            <Stage
              key={open.id}
              agent={open}
              index={index}
              total={AGENTS.length}
              morph={morph}
              reduced={reduced}
              onClose={close}
              onStep={step}
            />
          )}
        </div>
      </SectionContainer>
    </section>
  )
}
