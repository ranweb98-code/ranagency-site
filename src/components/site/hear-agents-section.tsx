"use client"

import { useRef, useState } from "react"
import { motion } from "motion/react"
import { Pause, Play } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"
import { SectionContainer } from "@/components/site/section-container"
import { cn } from "@/lib/utils"

interface HearAgent {
  id: string
  business: string
  tagline: string
  quote: string
  duration: string
  /** File in public/audio/. Leave undefined until the recording exists; the
   *  card then shows "בקרוב" and the play button stays disabled. */
  audioSrc?: string
}

// No audio exists yet and none is generated until Ran approves. Add the file
// to public/audio/ and set audioSrc to switch a card on.
const AGENTS: HearAgent[] = [
  {
    id: "ac",
    business: "מזגנים וחשמל",
    tagline: "תקלה דחופה? הטכנאי כבר בדרך",
    quote: "המזגן לא מקרר מאתמול, אפשר שמישהו יגיע?",
    duration: "0:45",
  },
  {
    id: "contractor",
    business: "קבלנים ובעלי מקצוע",
    tagline: "פרטי העבודה והכתובת נאספים בזמן שאתם באתר",
    quote: "אני רוצה הצעת מחיר לשיפוץ מטבח.",
    duration: "0:50",
  },
  {
    id: "restaurant",
    business: "מסעדות",
    tagline: "שולחן מלא בלי שמישהו מרים טלפון",
    quote: "יש מקום לשישה ביום חמישי בשמונה?",
    duration: "0:40",
  },
]

const BARS = [
  0.3, 0.55, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35, 0.7, 0.45, 0.85, 0.5, 0.3, 0.65, 0.9, 0.55, 0.4,
  0.75, 0.5, 0.3, 0.6, 0.8, 0.45, 0.35,
]

function Card({ agent }: { agent: HearAgent }) {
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
    <article className="flex h-full flex-col rounded-3xl border border-ran-glass-border-light bg-ran-surface-light-raised p-7 text-right">
      <h3 className="text-xl font-bold text-ran-text-on-light">{agent.business}</h3>
      <p className="mt-1 text-sm text-ran-text-on-light-muted">{agent.tagline}</p>

      <p className="mt-6 flex-1 text-[15px] leading-relaxed text-ran-text-on-light">
        <span className="text-ran-text-on-light-muted">הלקוח: </span>
        &ldquo;{agent.quote}&rdquo;
      </p>

      <div className="mt-6 flex items-center gap-4 rounded-2xl bg-ran-surface-subtle p-3" dir="ltr">
        <button
          type="button"
          onClick={toggle}
          disabled={!ready}
          aria-label={playing ? "השהה" : "נגן"}
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ran-text-on-light text-white transition-transform",
            ready ? "hover:scale-105" : "cursor-not-allowed opacity-40",
          )}
        >
          {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5 translate-x-px" aria-hidden />}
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

        <span className="w-10 shrink-0 text-xs tabular-nums text-ran-text-on-light-muted">{agent.duration}</span>
      </div>

      {!ready && <p className="mt-3 text-xs text-ran-text-on-light-muted">ההקלטה תתווסף בקרוב</p>}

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
    </article>
  )
}

export function HearAgentsSection() {
  return (
    <section id="hear" className="bg-ran-surface-subtle py-24 md:py-28">
      <SectionContainer>
        <Reveal className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
            שמעו אותם
          </p>
          <h2
            className="font-extrabold text-ran-text-on-light"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.025em", lineHeight: 1.1 }}
          >
            שלושה סוכנים, שלוש שיחות
          </h2>
          <p className="text-ran-text-on-light-muted" style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}>
            לחצו נגן ושמעו איך הסוכן עונה ללקוח אמיתי.
          </p>
        </Reveal>

        <RevealGroup className="grid gap-5 md:grid-cols-3" stagger={0.1}>
          {AGENTS.map((agent) => (
            <RevealItem key={agent.id} className="h-full">
              <Card agent={agent} />
            </RevealItem>
          ))}
        </RevealGroup>
      </SectionContainer>
    </section>
  )
}
