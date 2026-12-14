"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"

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
    still: "/images/agents/contractor-still.jpg",
    video: "/videos/agents/contractor-wave.mp4",
  },
]

const BARS = [
  0.3, 0.55, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35, 0.7, 0.45, 0.85, 0.5, 0.3, 0.65, 0.9, 0.55, 0.4,
  0.75, 0.5, 0.3, 0.6, 0.8, 0.45, 0.35,
]

function Character({ agent, active }: { agent: HearAgent; active: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const played = useRef(false)

  // The wave plays once each time this character becomes the active slide,
  // then holds its calm last frame.
  useEffect(() => {
    const el = video.current
    if (!el) return
    if (active) {
      if (!played.current) {
        played.current = true
        el.currentTime = 0
        void el.play().catch(() => undefined)
      }
    } else {
      played.current = false
      el.pause()
      el.currentTime = 0
    }
  }, [active])

  return (
    <div className="relative mx-auto aspect-[3/4] w-full max-w-[300px] md:max-w-[340px]">
      {/* Poster underneath; the clip sits on top, fully opaque. Never blend the
          two: where the poses differ a multiply shows both figures at once. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-ratio art, no srcset needed */}
      <img
        src={agent.still}
        alt={agent.title}
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      {!videoFailed && (
        <video
          ref={video}
          src={agent.video}
          muted
          playsInline
          preload="metadata"
          aria-hidden
          poster={agent.still}
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
    </div>
  )
}

function Slide({ agent, active }: { agent: HearAgent; active: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const ready = Boolean(agent.audioSrc)

  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play()
    else el.pause()
  }

  // Leaving the slide stops its voice.
  useEffect(() => {
    if (!active) audio.current?.pause()
  }, [active])

  return (
    <article
      className={cn(
        "grid w-full shrink-0 snap-center items-center gap-8 px-2 transition-opacity duration-500 md:grid-cols-2 md:gap-12",
        active ? "opacity-100" : "opacity-40",
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <Character agent={agent} active={active} />
      </motion.div>

      <div className="text-right">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
          {agent.voice}
        </p>
        <h3
          className="mt-2 font-extrabold text-ran-text-on-light"
          style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.025em", lineHeight: 1.1 }}
        >
          {agent.title}
        </h3>
        <p className="mt-3 max-w-md text-ran-text-on-light-muted" style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}>
          {agent.does}
        </p>

        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-ran-glass-border-light bg-ran-surface-light-raised p-3" dir="ltr">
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
      </div>
    </article>
  )
}

export function HearAgentsSection() {
  const track = useRef<HTMLDivElement>(null)
  const slides = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)

  // The active slide is the one most visible in the scroller. Nothing is
  // "active" until the section itself is on screen, so the first wave happens
  // when the visitor actually scrolls here.
  useEffect(() => {
    const root = track.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio > 0.6) {
            const i = slides.current.indexOf(e.target as HTMLDivElement)
            if (i >= 0) {
              setActive(i)
              setStarted(true)
            }
          }
        }
      },
      { root, threshold: [0.6] },
    )
    slides.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [])

  const go = useCallback((i: number) => {
    const next = Math.max(0, Math.min(AGENTS.length - 1, i))
    slides.current[next]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" })
  }, [])

  return (
    <section
      id="hear"
      className="bg-ran-surface-light py-24 md:py-28"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active + 1)
        if (e.key === "ArrowRight") go(active - 1)
      }}
    >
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
            כל דמות היא קול אחד של סוכן אמיתי. החליקו הצידה כדי להכיר את כולם.
          </p>
        </Reveal>

        <div className="relative">
          <div
            ref={track}
            className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            tabIndex={0}
            aria-roledescription="קרוסלה"
          >
            {AGENTS.map((agent, i) => (
              <div
                key={agent.id}
                ref={(el) => {
                  slides.current[i] = el
                }}
                className="flex w-full min-w-0 shrink-0 snap-center"
              >
                <Slide agent={agent} active={started && active === i} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="הקודם"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light transition disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
          <div className="flex items-center gap-2" aria-hidden>
            {AGENTS.map((a, i) => (
              <span
                key={a.id}
                className={cn(
                  "h-2 rounded-full bg-ran-text-on-light transition-all",
                  i === active ? "w-6" : "w-2 opacity-25",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === AGENTS.length - 1}
            aria-label="הבא"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light transition disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </SectionContainer>
    </section>
  )
}
