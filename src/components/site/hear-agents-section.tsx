"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import { Check, ChevronLeft, ChevronRight, Headphones, Mic, Pause, Play, RotateCcw, X } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"
import { cn } from "@/lib/utils"

interface HearAgent {
  id: string
  title: string
  voice: string
  /** One-line summary of what the agent does for the business. */
  does: string
  /** Three short capabilities, shown as pills on the stage. */
  skills: string[]
  /** Illustrative exchange shown as the live call. Not a recording. Times are
   *  written in words, the way the agent says them. */
  transcript: { from: "caller" | "agent"; text: string }[]
  /** What the call ends in. */
  outcome: string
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
    skills: ["קביעת תורים", "מחירים והכנה לטיפול", "תזכורות"],
    transcript: [
      { from: "caller", text: "היי, אני צריכה להזיז את התור של מחר." },
      { from: "agent", text: "בטח. אפשר שם מלא?" },
      { from: "caller", text: "דנה לוי." },
      { from: "agent", text: "מצאתי, מחר בעשר בבוקר. פנוי ביום חמישי בארבע אחר הצהריים, מתאים?" },
      { from: "caller", text: "כן, חמישי." },
      { from: "agent", text: "מעולה, הזזתי. אשלח לך תזכורת יום לפני." },
    ],
    outcome: "תור הוזז · חמישי 16:00",
    cutout: "/images/agents/dental-cutout.webp",
    still: "/images/agents/dental-still.jpg",
    video: "/videos/agents/dental-wave.mp4",
  },
  {
    id: "contractor",
    title: "מזכיר של שיפוצניק",
    voice: "קול גברי",
    does: "אוסף פרטי עבודה וכתובת, קובע ביקור להצעת מחיר ומסמן תקלות דחופות.",
    skills: ["פרטי עבודה וכתובת", "ביקור להצעת מחיר", "תקלות דחופות"],
    transcript: [
      { from: "caller", text: "יש לי נזילה מתחת לכיור, אפשר שמישהו יבוא?" },
      { from: "agent", text: "בטח. באיזו עיר ומה הכתובת?" },
      { from: "caller", text: "רמת גן, רחוב הרצל שמונה." },
      { from: "agent", text: "תודה. יש מים על הרצפה, זה דחוף?" },
      { from: "caller", text: "קצת, אבל סגרתי את הברז." },
      { from: "agent", text: "יופי. יש ביקור פנוי מחר בעשר בבוקר או בשלוש וחצי." },
    ],
    outcome: "ביקור נקבע · מחר 10:00 · ליד חם",
    cutout: "/images/agents/contractor-cutout.webp",
    still: "/images/agents/contractor-still.jpg",
    video: "/videos/agents/contractor-wave.mp4",
  },
]

const BARS = [
  0.3, 0.55, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35, 0.7, 0.45, 0.85, 0.5, 0.3, 0.65, 0.9, 0.55, 0.4,
  0.75, 0.5, 0.3, 0.6, 0.8, 0.45, 0.35, 0.7, 0.5, 0.9, 0.4,
]

const EASE = [0.16, 1, 0.3, 1] as const
const SPRING = { type: "spring", stiffness: 340, damping: 30, mass: 0.9 } as const
// The fly-in from the line-up to the stage: slower and softer than the entrance.
const MORPH = { layout: { type: "spring", stiffness: 150, damping: 24, mass: 1 } } as const
/** How long the figure takes to land before the extras (tilt, bob, call) begin. */
const SETTLE_MS = 900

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

  const nudge = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * 280, behavior: "smooth" })

  return (
    <motion.div
      className="relative"
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={{ duration: hidden ? 0.25 : 0.4, delay: hidden ? 0 : 0.15 }}
      style={{ pointerEvents: hidden ? "none" : "auto" }}
      aria-hidden={hidden}
    >
      <div className="relative flex min-h-[24rem] items-center justify-center md:min-h-[31rem]">
        {/* a wide soft glow the characters stand in */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[56%] h-[78%] w-[min(92%,860px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(242,73,28,0.13),rgba(242,73,28,0.04)_55%,transparent)]"
        />
        {overflow && (
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="הבא"
            className="absolute end-0 top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ran-text-on-light shadow-[var(--shadow-card)] md:flex"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        )}
        <ul
          ref={row}
          className="relative -mb-8 flex w-max max-w-full snap-x items-end overflow-x-auto px-4 pb-10 pt-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="הסוכנים"
        >
          {agents.map((agent, i) => (
            <motion.li
              key={agent.id}
              className="group/figure relative w-[min(52vw,300px)] shrink-0 snap-center md:w-[clamp(210px,23vw,310px)] [&:not(:first-child)]:-ms-14 md:[&:not(:first-child)]:-ms-28"
              initial={{ opacity: 0, y: 56, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={reduced ? { duration: 0 } : { ...SPRING, delay: i * 0.07 }}
              whileHover={reduced ? undefined : { y: -8 }}
              style={{ zIndex: agents.length - i }}
            >
              {/* "meet me" pill that rises over the head on hover or focus */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center opacity-0 transition-all duration-300 group-focus-within/figure:-translate-y-1 group-focus-within/figure:opacity-100 group-hover/figure:-translate-y-1 group-hover/figure:opacity-100"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(0,0,0,0.6)]">
                  <Headphones className="size-3.5 text-ran-brand-hi" />
                  שמעו אותי
                </span>
              </span>
              <motion.div layoutId={`fig-${agent.id}`} transition={MORPH} className="relative aspect-[3/4] w-full">
                {/* soft floor shadow so the line-up stands on something */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-[18%] bottom-[1.5%] h-5 rounded-[50%] bg-black/[0.16] blur-md"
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
                  className="absolute inset-x-[20%] inset-y-0 cursor-pointer rounded-3xl outline-none"
                />
              </motion.div>
            </motion.li>
          ))}
        </ul>
        {overflow && (
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="הקודם"
            className="absolute start-0 top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ran-text-on-light shadow-[var(--shadow-card)] md:flex"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        )}
      </div>

      {/* Names live in their own row, never inside the overlapping figures, so a
          pill can't be squeezed, wrapped or covered by its neighbour. */}
      <ul className="relative mt-1 flex flex-wrap items-stretch justify-center gap-2 px-2 md:gap-3">
        {agents.map((agent) => (
          <li key={agent.id} className="flex">
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => onOpen(agent.id)}
              className="inline-flex cursor-pointer flex-col items-center justify-center whitespace-nowrap rounded-3xl bg-white px-4 py-2 text-center text-[12.5px] font-semibold leading-tight text-ran-text-on-light shadow-[0_8px_18px_-10px_rgba(17,17,17,0.35)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-10px_rgba(17,17,17,0.45)] md:flex-row md:gap-2 md:rounded-full md:px-5 md:text-[13.5px]"
            >
              {agent.title}
              <span className="text-[11.5px] font-normal text-ran-text-on-light-muted md:text-[13px]">
                <span className="hidden md:inline">· </span>
                {agent.voice}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* The character on the stage                                          */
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
  onWave,
}: {
  agent: HearAgent
  layoutId?: string
  autoplayDelay: number
  reduced: boolean
  onWave: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const raf = useRef(0)
  const waveRef = useRef(onWave)
  // The still is the fallback until the canvas has its first frame. After
  // that only the canvas shows: both layers visible at once would double the
  // figure whenever the clip moves.
  const [painted, setPainted] = useState(false)
  const paintedRef = useRef(false)

  useEffect(() => {
    waveRef.current = onWave
  }, [onWave])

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
    if (!paintedRef.current) {
      paintedRef.current = true
      setPainted(true)
    }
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
    waveRef.current()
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
      className="relative mx-auto aspect-[3/4] w-full max-w-[280px] md:max-w-[380px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-ratio art, no srcset needed */}
      <img
        src={agent.still}
        alt={agent.title}
        draggable={false}
        className={cn(
          "absolute inset-0 h-full w-full object-contain transition-opacity duration-300",
          painted && "opacity-0",
        )}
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

/** The portrait card: orbit rings, a breathing glow, greeting pulses, and a
 *  pointer-driven parallax that only starts once the figure has landed. */
function Portrait({
  agent,
  morph,
  reduced,
  pulses,
  speaking,
  settled,
  onWave,
}: {
  agent: HearAgent
  morph: boolean
  reduced: boolean
  pulses: number[]
  speaking: boolean
  settled: boolean
  onWave: () => void
}) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 90, damping: 18, mass: 0.6 })
  const sy = useSpring(my, { stiffness: 90, damping: 18, mass: 0.6 })
  const figX = useTransform(sx, (v) => v * 16)
  const figY = useTransform(sy, (v) => v * 10)
  const ringX = useTransform(sx, (v) => v * -12)
  const ringY = useTransform(sy, (v) => v * -8)

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!settled || reduced || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  function onLeave() {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative isolate flex min-h-[420px] items-end justify-center overflow-hidden rounded-[2rem] bg-[linear-gradient(180deg,#f7f7f7_0%,#e9e9e9_100%)] shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(17,17,17,0.05)] md:min-h-[560px] md:rounded-[2.2rem]"
      initial={reduced ? false : { clipPath: "inset(10% 10% 10% 10% round 2rem)", opacity: 0 }}
      animate={{ clipPath: "inset(0% 0% 0% 0% round 2rem)", opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      {/* breathing brand glow */}
      <motion.span
        aria-hidden
        className="absolute left-1/2 top-[44%] size-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(242,73,28,0.2),rgba(242,73,28,0.06)_60%,transparent)]"
        animate={reduced ? undefined : { scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* orbit rings */}
      <motion.div aria-hidden className="absolute inset-0" style={{ x: ringX, y: ringY }}>
        {[0.52, 0.74, 0.98].map((size, i) => (
          <motion.span
            key={size}
            className={cn(
              "absolute left-1/2 top-[44%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border",
              i === 2 ? "border-dashed border-black/[0.13]" : "border-black/[0.08]",
            )}
            style={{ width: `${size * 100}%` }}
            initial={reduced ? false : { scale: 0.55, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              ...(i === 2 && !reduced ? { rotate: 360 } : {}),
            }}
            transition={{
              scale: { duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 },
              opacity: { duration: 0.6, delay: 0.1 + i * 0.12 },
              rotate: { duration: 90, repeat: Infinity, ease: "linear" },
            }}
          />
        ))}
        {/* a bead riding the middle ring */}
        {!reduced && (
          <motion.span
            className="absolute left-1/2 top-[44%] aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2"
            animate={{ rotate: -360 }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          >
            <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ran-brand shadow-[0_0_14px_var(--brand)]" />
          </motion.span>
        )}
      </motion.div>

      {/* pulses: one when the wave starts, one for every line the agent speaks */}
      <AnimatePresence>
        {pulses.map((id) => (
          <motion.span
            key={id}
            aria-hidden
            className="absolute left-1/2 top-[44%] aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ran-brand/70"
            initial={{ scale: 0.7, opacity: 0.7 }}
            animate={{ scale: 2.1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.7, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      {/* The clip has a pure white backdrop. Multiplying the whole figure group (not
          the still and canvas separately, which doubled the figure) onto the card
          lets the rings and glow show through the white. */}
      <motion.div className="relative w-full px-6 pb-6 pt-10 mix-blend-multiply md:pb-8" style={{ x: figX, y: figY }}>
        <motion.div
          animate={settled && !reduced ? { y: [0, -7, 0] } : { y: 0 }}
          transition={settled && !reduced ? { duration: 6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
        >
          <StageCharacter
            key={agent.id}
            agent={agent}
            layoutId={morph ? `fig-${agent.id}` : undefined}
            autoplayDelay={morph ? 380 : 120}
            reduced={reduced}
            onWave={onWave}
          />
        </motion.div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-[26%] bottom-[2.2rem] h-5 rounded-[50%] bg-black/[0.14] blur-md md:bottom-[2.8rem]"
        />
      </motion.div>

      {/* who is on the line */}
      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 md:inset-x-5 md:top-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-ran-text-on-light shadow-[0_8px_18px_-10px_rgba(17,17,17,0.4)]">
          <span className="relative flex size-2">
            <span
              className={cn(
                "absolute inset-0 rounded-full bg-ran-brand",
                speaking && "animate-ping",
              )}
            />
            <span className="relative size-2 rounded-full bg-ran-brand" />
          </span>
          {agent.voice}
        </span>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* The call                                                            */
/* ------------------------------------------------------------------ */

function formatClock(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

/** A dark "live call" card: bubbles land one by one, the agent types before it
 *  answers, a timer runs, and the call ends in an outcome chip. A replay is a
 *  remount (new `key`), so every run starts from a clean state. */
function CallCard({
  agent,
  startDelay,
  reduced,
  onAgentLine,
  onReplay,
}: {
  agent: HearAgent
  startDelay: number
  reduced: boolean
  onAgentLine: () => void
  onReplay: () => void
}) {
  const lines = agent.transcript
  const [shown, setShown] = useState(reduced ? lines.length : 0)
  const [typing, setTyping] = useState(false)
  const [seconds, setSeconds] = useState(reduced ? 47 : 0)
  const listRef = useRef<HTMLUListElement>(null)
  const speakRef = useRef(onAgentLine)
  const done = shown >= lines.length

  useEffect(() => {
    speakRef.current = onAgentLine
  }, [onAgentLine])

  useEffect(() => {
    if (reduced) return
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let clock = startDelay
    lines.forEach((line, i) => {
      const read = 700 + line.text.length * 22
      if (line.from === "agent") {
        at(clock, () => setTyping(true))
        clock += 900
        at(clock, () => {
          setTyping(false)
          setShown(i + 1)
          speakRef.current()
        })
      } else {
        at(clock, () => setShown(i + 1))
      }
      clock += read
    })
    // the call clock ticks along, then stops with the last line
    const total = clock
    const tick = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    at(total, () => window.clearInterval(tick))
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.clearInterval(tick)
    }
  }, [lines, startDelay, reduced])

  // keep the newest line in view inside the card
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" })
  }, [shown, typing, reduced])

  return (
    <div className="n-card-dark relative flex h-full min-h-[330px] flex-col overflow-hidden p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="size-10 shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-ran-brand-hi to-ran-brand-lo ring-2 ring-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny avatar crop of the cut-out */}
            <img src={agent.cutout} alt="" className="size-full scale-[1.35] object-cover object-top" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-semibold">{agent.title}</span>
            <span className="block text-[12px] text-white/50">שיחה להמחשה</span>
          </span>
        </div>
        <span className="flex shrink-0 items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-[12px] font-medium tabular-nums ring-1 ring-white/10">
          <span className={cn("size-1.5 rounded-full", done ? "bg-white/40" : "animate-pulse bg-ran-brand")} />
          <span dir="ltr">{formatClock(seconds)}</span>
        </span>
      </div>

      <ul
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="דוגמה לשיחה"
      >
        {lines.slice(0, shown).map((line, i) => (
          <motion.li
            key={i}
            layout={!reduced}
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            className={cn(
              "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-[1.55]",
              line.from === "agent"
                ? "self-end rounded-es-md bg-white text-[#111]"
                : "self-start rounded-ss-md bg-white/[0.09] text-white/85 ring-1 ring-white/10",
            )}
          >
            {line.text}
          </motion.li>
        ))}
        {typing && (
          <motion.li
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex w-fit items-center gap-1 self-end rounded-2xl rounded-es-md bg-white/90 px-4 py-3"
            aria-hidden
          >
            {[0, 1, 2].map((d) => (
              <span key={d} className="chat-dot size-1.5 rounded-full bg-[#111]/60" style={{ animationDelay: `${d * 0.15}s` }} />
            ))}
          </motion.li>
        )}
      </ul>

      <div className="mt-2 flex min-h-[44px] items-center justify-between gap-3 px-1">
        <AnimatePresence>
          {done && (
            <motion.span
              initial={reduced ? false : { opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="inline-flex items-center gap-2 rounded-full bg-ran-brand px-3.5 py-2 text-[13px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(242,73,28,0.9)]"
            >
              <Check className="size-4" strokeWidth={3} aria-hidden />
              {agent.outcome}
            </motion.span>
          )}
        </AnimatePresence>
        {done && (
          <button
            type="button"
            onClick={onReplay}
            className="ms-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            שוב
          </button>
        )}
      </div>
    </div>
  )
}

/** Play button plus a waveform. Disabled ("בקרוב") until a real recording exists. */
function VoicePlayer({ agent }: { agent: HearAgent }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const ready = Boolean(agent.audioSrc)

  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play()
    else el.pause()
  }

  return (
    <div className="flex items-center gap-4 rounded-[1.4rem] bg-[#f4f4f4] p-3 shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(17,17,17,0.05)]" dir="ltr">
      <button
        type="button"
        onClick={toggle}
        disabled={!ready}
        aria-label={playing ? "השהה" : "שמע אותי"}
        className={cn(
          "flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#111] px-5 text-sm font-semibold text-white transition-transform",
          ready ? "hover:scale-105" : "cursor-not-allowed opacity-50",
        )}
      >
        {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}
        <span dir="rtl">{ready ? "שמע אותי" : "בקרוב"}</span>
      </button>

      <div className="flex h-10 flex-1 items-center gap-[3px]" aria-hidden>
        {BARS.map((h, i) => (
          <motion.span
            key={i}
            className={cn("w-[3px] rounded-full", ready ? "bg-[#111]" : "bg-black/20")}
            style={{ height: `${h * 100}%` }}
            animate={
              playing
                ? { scaleY: [1, 0.35, 1] }
                : ready
                  ? { scaleY: 1 }
                  : { scaleY: [1, 0.78, 1] }
            }
            transition={
              playing || !ready
                ? { duration: 1.6 + (i % 5) * 0.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.05 }
                : { duration: 0.3 }
            }
          />
        ))}
      </div>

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
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Stage: the opened character                                         */
/* ------------------------------------------------------------------ */

/** Words rise out of a mask one after the other. */
function RevealWords({ text, delay, reduced }: { text: string; delay: number; reduced: boolean }) {
  const words = text.split(" ")
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduced ? false : { y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.75, ease: EASE, delay: delay + i * 0.07 }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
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
  const root = useRef<HTMLDivElement>(null)
  const [settled, setSettled] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [pulses, setPulses] = useState<number[]>([])
  const [runKey, setRunKey] = useState(0)
  const counter = useRef(0)
  const alive = useRef(true)
  const quiet = useRef<number | undefined>(undefined)

  useEffect(() => {
    alive.current = true
    const t = window.setTimeout(() => setSettled(true), morph ? SETTLE_MS : 350)
    return () => {
      alive.current = false
      window.clearTimeout(t)
      window.clearTimeout(quiet.current)
    }
  }, [morph])

  // One expanding ring per beat: the wave at the start, then each agent line.
  const emit = useCallback(() => {
    if (!alive.current) return
    const id = ++counter.current
    setPulses((p) => [...p.slice(-2), id])
    setSpeaking(true)
    window.clearTimeout(quiet.current)
    quiet.current = window.setTimeout(() => alive.current && setSpeaking(false), 1700)
    window.setTimeout(() => alive.current && setPulses((p) => p.filter((x) => x !== id)), 1800)
  }, [])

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

  const rise = (delay: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: (morph ? 0.25 : 0.05) + delay, ease: EASE },
  })

  return (
    <div ref={root} className="relative col-start-1 row-start-1">
      <div className="mb-3 flex items-center justify-between gap-3 md:mb-4">
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-ran-text-on-light shadow-[var(--shadow-card)] transition hover:scale-[1.03]"
        >
          <X className="size-4" aria-hidden />
          כל הסוכנים
        </button>

        {total > 1 && (
          <div className="flex items-center gap-3">
            <span dir="ltr" className="text-[13px] font-medium tabular-nums text-ran-text-on-light-muted" aria-hidden>
              <span className="text-ran-text-on-light">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => onStep(-1)}
              disabled={index === 0}
              aria-label="הקודם"
              className="flex size-10 items-center justify-center rounded-full bg-white text-ran-text-on-light shadow-[var(--shadow-card)] transition hover:scale-105 disabled:opacity-35 disabled:hover:scale-100"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              disabled={index === total - 1}
              aria-label="הבא"
              className="flex size-10 items-center justify-center rounded-full bg-white text-ran-text-on-light shadow-[var(--shadow-card)] transition hover:scale-105 disabled:opacity-35 disabled:hover:scale-100"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-4">
        <Portrait
          agent={agent}
          morph={morph}
          reduced={reduced}
          pulses={pulses}
          speaking={speaking}
          settled={settled}
          onWave={emit}
        />

        <div className="flex min-w-0 flex-col gap-3 md:gap-4">
          <motion.div key={`${agent.id}-text`} className="n-card-soft p-6 md:p-7" {...rise(0)}>
            <Tag>על הקו עכשיו</Tag>
            <h3 className="mt-4 text-[clamp(1.8rem,1.3rem+2vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ran-text-on-light">
              <RevealWords text={agent.title} delay={morph ? 0.35 : 0.1} reduced={reduced} />
            </h3>
            <p className="mt-3 max-w-lg text-[15px] leading-[1.7] text-ran-text-on-light-muted md:text-[16px]">{agent.does}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {agent.skills.map((skill, i) => (
                <motion.li
                  key={skill}
                  initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 24, delay: (morph ? 0.7 : 0.3) + i * 0.08 }}
                  className="rounded-full bg-black/[0.05] px-3.5 py-2 text-[13px] font-medium text-ran-text-on-light"
                >
                  {skill}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...rise(0.1)}>
            <VoicePlayer agent={agent} />
          </motion.div>

          <motion.div className="min-h-0 flex-1" {...rise(0.18)}>
            <CallCard
              key={`${agent.id}-${runKey}`}
              agent={agent}
              startDelay={runKey > 0 ? 500 : morph ? 1500 : 800}
              reduced={reduced}
              onAgentLine={emit}
              onReplay={() => setRunKey((k) => k + 1)}
            />
          </motion.div>
          <p className="px-2 text-[12px] text-ran-text-on-light-muted">
            תמלול להמחשה. ההקלטה האמיתית תתווסף בקרוב.
          </p>
        </div>
      </div>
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
    <Band id="hear" className="pt-3 md:pt-4">
      <div className="n-panel overflow-hidden px-3 pb-6 pt-10 md:px-8 md:pb-10 md:pt-16">
        <Reveal className="mx-auto mb-6 max-w-2xl text-center md:mb-8">
          <Tag tone="soft">
            <Headphones className="size-3.5 text-ran-brand" aria-hidden />
            שמעו אותם
          </Tag>
          <Heading lead="הכירו את הסוכנים," faded="קול אחד לכל עסק" className="mt-5" />
          {!open && (
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-[1.7] text-ran-text-on-light-muted md:text-[17px]">
              כל דמות היא קול של סוכן אמיתי. לחצו על דמות כדי להכיר אותה.
            </p>
          )}
        </Reveal>

        <div className="grid grid-cols-[minmax(0,1fr)]">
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

        <Reveal className="mt-6 md:mt-10">
          <div className="n-card-dark relative flex flex-col gap-5 overflow-hidden p-6 md:flex-row md:items-center md:justify-between md:gap-8 md:p-8">
            <span
              aria-hidden
              className="pointer-events-none absolute -start-16 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(242,73,28,0.5),transparent)]"
            />
            <div className="relative flex items-start gap-4 md:items-center md:gap-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-ran-brand-hi to-ran-brand shadow-[0_12px_24px_-12px_rgba(242,73,28,0.9),inset_0_1px_0_rgba(255,255,255,0.4)]">
                <Mic className="size-5 text-white" aria-hidden />
              </span>
              <div>
                <h3 className="text-[clamp(1.35rem,1.1rem+0.9vw,1.9rem)] font-medium leading-tight tracking-[-0.02em] text-white">
                  רוצים קול משלכם?
                </h3>
                <p className="mt-1.5 max-w-xl text-balance text-[14.5px] leading-[1.7] text-white/65 md:text-[15.5px]">
                  אפשר ליצור לסוכן כל קול שתרצו. מספיקה הקלטה של שלוש דקות של האדם שמדבר, בהסכמתו.
                </p>
              </div>
            </div>
            <PillLink variant="brand" arrow href="#contact" className="relative shrink-0 self-start md:self-center">
              לבירור
            </PillLink>
          </div>
        </Reveal>
      </div>
    </Band>
  )
}
