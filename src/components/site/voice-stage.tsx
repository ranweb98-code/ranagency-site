"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { motion, useInView } from "motion/react"
import { Phone, Sparkles } from "lucide-react"

import { EXAMPLES, type Line, type VoiceExample } from "@/components/site/voice-examples-data"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/* "How a call sounds, in three trades": one dark stage instead of three
 * identical cards.
 *
 * A call plays out on the left of the stage: the waveform follows who is
 * talking, the words land one by one, and the detail the agent picks out of a
 * sentence is marked as it arrives. On the other side a lead ticket fills in
 * row by row from those marked details, and when the call ends the outcome
 * stamps itself on. Then the stage moves to the next trade.
 *
 * Everything the visitor can see is derived from one number per scene (how
 * many timeline events have fired), so there is a single timer chain and no
 * per-item state. All three scenes are rendered in one grid cell, so the
 * stage keeps the height of the tallest and nothing below it jumps when the
 * tab changes. */

interface TimelineEvent {
  t: number
  kind: "line" | "field" | "outcome"
  index: number
}

interface Scene {
  events: TimelineEvent[]
  /** Time of the last event: the outcome landing. */
  endT: number
}

const LEAD_MS = 700
/** How long the finished call stays on screen before the next trade. */
const HOLD_MS = 4200
/** Pause after scrolling back in, before a half-played call carries on. */
const RESUME_MS = 350
const WORD_MS = 70

const wordCount = (line: Line) =>
  line.parts
    .map((part) => (typeof part === "string" ? part : part.hl))
    .join("")
    .split(/\s+/)
    .filter(Boolean).length

function buildScene(example: VoiceExample): Scene {
  const events: TimelineEvent[] = []
  let t = LEAD_MS
  example.call.forEach((line, i) => {
    events.push({ t, kind: "line", index: i })
    let end = t + 900 + wordCount(line) * 170
    let k = 0
    example.fields.forEach((field, fi) => {
      if (field.after !== i) return
      const at = t + 800 + k * 450
      events.push({ t: at, kind: "field", index: fi })
      end = Math.max(end, at + 750)
      k++
    })
    t = end
  })
  const endT = t + 150
  events.push({ t: endT, kind: "outcome", index: 0 })
  return { events, endT }
}

const SCENES = EXAMPLES.map(buildScene)

// Hand-written so the server and the browser draw the same bars.
const BARS = [34, 52, 41, 70, 58, 86, 64, 92, 74, 100, 80, 94, 68, 88, 60, 78, 50, 84, 62, 96, 72, 90, 56, 76, 46, 64, 40, 54, 36, 44]

interface Pos {
  tab: number
  fired: number[]
  runs: number[]
}

export function VoiceStage() {
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { amount: 0.3 })
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")

  const [pos, setPos] = useState<Pos>({
    tab: 0,
    fired: SCENES.map(() => 0),
    runs: SCENES.map(() => 0),
  })
  // The effect below reads how far the current scene got without re-running
  // on every event; the state copy is what the render uses.
  const firedRef = useRef<number[]>(SCENES.map(() => 0))

  const go = useCallback((next: number) => {
    const fired = firedRef.current.map((n, i) => (i === next ? 0 : n))
    firedRef.current = fired
    setPos((p) => ({ tab: next, fired, runs: p.runs.map((r, i) => (i === next ? r + 1 : r)) }))
  }, [])

  const { tab } = pos
  const run = pos.runs[tab]

  useEffect(() => {
    if (!inView || reduced) return
    const scene = SCENES[tab]
    const n0 = firedRef.current[tab]
    const base = n0 > 0 ? scene.events[n0 - 1].t : 0
    const lag = n0 > 0 ? RESUME_MS : 0
    const timers: number[] = []

    scene.events.slice(n0).forEach((event, k) => {
      const index = n0 + k
      timers.push(
        window.setTimeout(() => {
          const fired = firedRef.current.map((n, i) => (i === tab ? index + 1 : n))
          firedRef.current = fired
          setPos((p) => ({ ...p, fired }))
        }, event.t - base + lag),
      )
    })
    timers.push(window.setTimeout(() => go((tab + 1) % SCENES.length), scene.endT - base + lag + HOLD_MS))

    return () => timers.forEach(window.clearTimeout)
  }, [inView, reduced, tab, run, go])

  const playing = inView && !reduced

  return (
    <div
      ref={rootRef}
      className="n-panel-dark relative overflow-hidden p-3 md:p-5 lg:p-6"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -end-28 -top-28 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(242,73,28,0.3),rgba(242,73,28,0.07)_60%,transparent)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
      />

      <div
        role="tablist"
        aria-label="תחומי עסק"
        className="relative z-10 mx-auto grid w-full max-w-xl grid-cols-3 gap-1 rounded-[1.6rem] bg-white/[0.06] p-1 ring-1 ring-white/10 md:rounded-full md:gap-1.5"
      >
        {EXAMPLES.map((example, i) => {
          const on = i === tab
          const Icon = example.icon
          return (
            <button
              key={example.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => i !== tab && go(i)}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 whitespace-nowrap rounded-[1.3rem] px-2 pb-3.5 pt-2.5 text-[13px] font-semibold transition-colors md:flex-row md:gap-2.5 md:rounded-full md:px-5 md:pb-4 md:pt-3 md:text-[14.5px]",
                on ? "text-ran-text-on-light" : "text-white/65 hover:text-white",
              )}
            >
              {on && (
                <motion.span
                  layoutId="voice-tab"
                  className="absolute inset-0 rounded-[1.3rem] bg-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.7)] md:rounded-full"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <Icon className="relative size-[18px]" aria-hidden />
              <span className="relative">{example.short}</span>
              {on && !reduced && (
                <span className="absolute inset-x-5 bottom-1.5 h-[3px] overflow-hidden rounded-full bg-black/10 md:inset-x-8">
                  <span
                    key={`${tab}-${run}`}
                    style={{
                      animationDuration: `${SCENES[tab].endT + HOLD_MS}ms`,
                      animationPlayState: playing ? "running" : "paused",
                    }}
                    className="snap-dot-fill absolute inset-0 origin-right rounded-full bg-ran-brand"
                  />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="relative z-10 mt-3 grid md:mt-5">
        {EXAMPLES.map((example, i) => (
          <SceneView
            key={example.id}
            example={example}
            scene={SCENES[i]}
            fired={reduced ? SCENES[i].events.length : pos.fired[i]}
            active={i === tab}
            running={playing && i === tab}
            run={pos.runs[i]}
          />
        ))}
      </div>
    </div>
  )
}

function SceneView({
  example,
  scene,
  fired,
  active,
  running,
  run,
}: {
  example: VoiceExample
  scene: Scene
  fired: number
  active: boolean
  running: boolean
  run: number
}) {
  const seen = scene.events.slice(0, fired)
  const lineCount = seen.filter((e) => e.kind === "line").length
  const filled = new Set(seen.filter((e) => e.kind === "field").map((e) => e.index))
  const done = seen.some((e) => e.kind === "outcome")
  const last = seen[seen.length - 1]
  const mode: WaveMode =
    last?.kind === "line" ? (example.call[last.index].from === "agent" ? "agent" : "caller") : "idle"
  const status: TicketStatus = done ? "saved" : last?.kind === "field" ? "updating" : fired > 0 ? "listening" : "idle"

  return (
    <div
      aria-hidden={!active}
      inert={!active}
      className={cn(
        "col-start-1 row-start-1 grid gap-3 transition-opacity duration-500 md:gap-4 lg:grid-cols-[1.3fr_1fr] lg:gap-5",
        active ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <CallPanel
        example={example}
        lineCount={lineCount}
        mode={mode}
        running={running}
        ended={done}
        run={run}
      />
      <Ticket example={example} filled={filled} done={done} status={status} />
    </div>
  )
}

type WaveMode = "agent" | "caller" | "idle"

function CallPanel({
  example,
  lineCount,
  mode,
  running,
  ended,
  run,
}: {
  example: VoiceExample
  lineCount: number
  mode: WaveMode
  running: boolean
  ended: boolean
  run: number
}) {
  return (
    <section className="flex flex-col rounded-[1.6rem] bg-white/[0.05] p-4 ring-1 ring-white/10 md:rounded-[1.9rem] md:p-6">
      <header className="flex items-center gap-3.5">
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_10px_22px_-8px_rgba(242,73,28,0.9)] md:size-12">
          <Phone className="size-5" aria-hidden />
          {!ended && (
            <span
              aria-hidden
              className={cn(
                "absolute inset-0 animate-ping rounded-full ring-2 ring-ran-brand/60 motion-reduce:hidden",
                !running && "[animation-play-state:paused]",
              )}
            />
          )}
        </span>
        <div className="min-w-0">
          <h3 className="whitespace-nowrap text-[17px] font-medium leading-tight text-white md:text-[19px]">
            {example.business}
          </h3>
          <p className="mt-0.5 text-[13px] leading-snug text-white/55">{example.role}</p>
        </div>
        <CallClock key={run} running={running && !ended} ended={ended} />
      </header>

      <Wave mode={mode} paused={!running} />

      <div className="flex flex-1 flex-col gap-2.5">
        {example.call.map((line, i) => (
          <Bubble key={i} line={line} visible={i < lineCount} />
        ))}
      </div>

      <ul className="mt-5 hidden flex-wrap gap-2 md:flex">
        {example.does.map((item) => (
          <li
            key={item}
            className="whitespace-nowrap rounded-full bg-white/[0.07] px-3.5 py-2 text-[12.5px] font-medium text-white/75 ring-1 ring-white/10"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}

function CallClock({ running, ended }: { running: boolean; ended: boolean }) {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSec((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [running])
  const text = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`
  return (
    <div className="ms-auto shrink-0 text-end">
      {(sec > 0 || !ended) && (
        <p dir="ltr" className="text-[15px] font-medium tabular-nums text-white md:text-[16px]">
          {text}
        </p>
      )}
      <p className="whitespace-nowrap text-[11.5px] text-white/45">{ended ? "הסתיימה" : "שיחה פעילה"}</p>
    </div>
  )
}

function Wave({ mode, paused }: { mode: WaveMode; paused: boolean }) {
  return (
    <div aria-hidden className="my-4 flex h-11 items-center justify-center gap-[3px] md:my-5 md:h-16 md:gap-1">
      {BARS.map((height, i) => (
        <span
          key={i}
          style={{ "--i": i, "--h": height } as CSSProperties}
          className={cn(
            "w-[3px] origin-center animate-[voice-bar_1.15s_ease-in-out_infinite] rounded-full transition-[background-color,scale] duration-300 [animation-delay:calc(var(--i)*-83ms)] [height:calc(var(--h)*1%)] md:w-[4px] motion-reduce:animate-none",
            mode === "agent" && "bg-ran-brand [scale:1_1]",
            mode === "caller" && "bg-white/70 [scale:1_0.62]",
            mode === "idle" && "bg-white/20 [scale:1_0.2]",
            paused && "[animation-play-state:paused]",
          )}
        />
      ))}
    </div>
  )
}

/** One spoken line. Its words arrive one after another and the details the
 *  agent files are marked once the sentence has landed. Hiding is instant
 *  (duration-0) so a scene that restarts never shows the old run fading out. */
function Bubble({ line, visible }: { line: Line; visible: boolean }) {
  let w = 0
  const total = wordCount(line)
  const content = line.parts.map((part, pi) => {
    const text = typeof part === "string" ? part : part.hl
    const pieces = text.split(/(\s+)/).map((piece, k) => {
      if (!piece) return null
      if (/^\s+$/.test(piece)) return piece
      const index = w++
      return (
        <span
          key={k}
          style={{ "--w": index } as CSSProperties}
          className={cn(
            "inline-block transition-[opacity,translate]",
            visible
              ? "translate-y-0 opacity-100 duration-500 [transition-delay:calc(var(--w)*70ms)]"
              : "translate-y-1.5 opacity-0 duration-0",
          )}
        >
          {piece}
        </span>
      )
    })
    if (typeof part === "string") return <span key={pi}>{pieces}</span>
    return (
      <mark
        key={pi}
        style={{ "--hd": total * WORD_MS + 250 } as CSSProperties}
        className={cn(
          "rounded-[3px] bg-transparent bg-[linear-gradient(rgba(242,73,28,0.4),rgba(242,73,28,0.4))] bg-no-repeat text-inherit [background-position:100%_94%]",
          visible
            ? "[background-size:100%_44%] transition-[background-size] duration-700 [transition-delay:calc(var(--hd)*1ms)]"
            : "[background-size:0%_44%] duration-0",
        )}
      >
        {pieces}
      </mark>
    )
  })

  return (
    <p
      className={cn(
        "max-w-[90%] rounded-2xl px-4 py-3 text-[14.5px] leading-[1.7] transition-[opacity,translate] md:max-w-[84%] md:text-[15.5px]",
        line.from === "agent"
          ? "self-end rounded-es-md bg-white text-ran-text-on-light shadow-[0_12px_26px_-16px_rgba(0,0,0,0.7)]"
          : "self-start rounded-ss-md bg-white/[0.09] text-white/90 ring-1 ring-white/10",
        visible ? "translate-y-0 opacity-100 duration-500" : "translate-y-3 opacity-0 duration-0",
      )}
    >
      {content}
    </p>
  )
}

type TicketStatus = "idle" | "listening" | "updating" | "saved"

const STATUS_TEXT: Record<TicketStatus, string> = {
  idle: "ממתין",
  listening: "מאזין",
  updating: "מעדכן",
  saved: "נשמר",
}

function Ticket({
  example,
  filled,
  done,
  status,
}: {
  example: VoiceExample
  filled: Set<number>
  done: boolean
  status: TicketStatus
}) {
  return (
    <aside
      className={cn(
        "relative flex flex-col rounded-[1.6rem] bg-white p-4 text-ran-text-on-light shadow-[0_30px_60px_-34px_rgba(0,0,0,0.85)] ring-2 transition-shadow duration-500 md:rounded-[1.9rem] md:p-6",
        done ? "ring-ran-brand/70" : "ring-transparent",
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]">
            <Sparkles className="size-[18px]" aria-hidden />
          </span>
          <div>
            <p className="whitespace-nowrap text-[15.5px] font-semibold leading-tight">כרטיס ליד</p>
            <p className="mt-0.5 whitespace-nowrap text-[12.5px] text-ran-text-on-light-muted">נוצר אוטומטית מהשיחה</p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors duration-300",
            status === "saved" ? "bg-ran-brand/12 text-ran-brand-lo" : "bg-black/[0.05] text-ran-text-on-light-muted",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              status === "saved" ? "bg-ran-brand" : status === "updating" ? "animate-pulse bg-ran-brand" : "bg-black/30",
            )}
          />
          {STATUS_TEXT[status]}
        </span>
      </header>

      <dl className="mt-4 flex flex-1 flex-col divide-y divide-black/[0.06] md:mt-5">
        {example.fields.map((field, i) => {
          const on = filled.has(i)
          return (
            <div
              key={field.label}
              className="relative -mx-2 grid grid-cols-[7rem_1fr] items-center gap-3 rounded-xl px-2 py-3.5 md:grid-cols-[8.2rem_1fr] md:py-[1.15rem]"
            >
              <span
                aria-hidden
                className={cn("pointer-events-none absolute inset-0 rounded-xl bg-ran-brand/15 opacity-0", on && "voice-flash")}
              />
              <dt className="relative flex items-center gap-2.5 whitespace-nowrap text-[13px] text-ran-text-on-light-muted">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-black/[0.045] text-ran-text-on-light">
                  <field.icon className="size-4" aria-hidden />
                </span>
                {field.label}
              </dt>
              <dd className="relative min-h-6 text-[16px] font-medium md:text-[17px]">
                <span
                  aria-hidden
                  className={cn(
                    "absolute start-0 top-1/2 h-3 w-24 -translate-y-1/2 rounded-full bg-black/[0.07] transition-opacity",
                    on ? "opacity-0 duration-300" : "animate-pulse opacity-100 duration-0 motion-reduce:animate-none",
                  )}
                />
                <span
                  className={cn(
                    "block transition-[opacity,translate]",
                    on ? "translate-y-0 opacity-100 duration-500" : "translate-y-1.5 opacity-0 duration-0",
                  )}
                >
                  {field.value}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>

      <div className="mt-4 grid md:mt-5">
        <p
          className={cn(
            "col-start-1 row-start-1 inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-dashed border-black/15 px-4 py-2.5 text-[13px] text-ran-text-on-light-muted transition-opacity duration-300",
            done ? "opacity-0" : "opacity-100",
          )}
        >
          ממתין לסיום השיחה
        </p>
        <p
          className={cn(
            "col-start-1 row-start-1 inline-flex w-fit origin-right items-center gap-2.5 whitespace-nowrap rounded-full bg-[#111] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_14px_26px_-14px_rgba(0,0,0,0.7)] transition-[opacity,scale]",
            done ? "scale-100 opacity-100 duration-500" : "scale-90 opacity-0 duration-0",
          )}
        >
          <span className="flex size-5 items-center justify-center rounded-full bg-ran-brand">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                pathLength={1}
                className={cn(
                  "[stroke-dasharray:1]",
                  done ? "[stroke-dashoffset:0] transition-[stroke-dashoffset] delay-200 duration-500" : "[stroke-dashoffset:1] duration-0",
                )}
              />
            </svg>
          </span>
          {example.outcome}
        </p>
      </div>
    </aside>
  )
}
