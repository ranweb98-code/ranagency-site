"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AlertTriangle, ChevronRight, TrendingUp, Wand2, type LucideIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SectionContainer } from "@/components/site/section-container"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

interface Story {
  /** Shown as a chip when a tab holds more than one story. */
  label?: string
  challenge: string
  solution: string
  result: string
}

interface UseCase {
  audience: string
  stories: Story[]
}

const USE_CASES: UseCase[] = [
  {
    audience: "מסעדות ומעדניות",
    stories: [
      {
        challenge: "מקבלים עשרות הודעות ביום על שעות פתיחה, תפריט, הזמנות ומיקום",
        solution: "סוכן קולי שיענה אוטומטית על כל השאלות בטלפון, יאסוף הזמנות ויקבע שולחנות",
        result:
          "פחות זמן על שאלות חוזרות, לקוחות לא ממתינים למענה, והזמנות ממשיכות להיכנס גם בשעות העומס",
      },
    ],
  },
  {
    audience: "מכוני יופי וקוסמטיקה",
    stories: [
      {
        challenge: "לקוחות מתקשרים ושולחים הודעות כל היום לקביעת תורים",
        solution: "סוכן קולי שיאפשר קביעת תורים אוטומטית 24/7 עם Google Calendar",
        result:
          "הלקוחות קובעים תורים לבד, אתה מקבל התראה מיידית, ואין יותר פספוסים או תורים כפולים",
      },
    ],
  },
  {
    audience: "עסקי שירותים ויועצים",
    stories: [
      {
        challenge: "מבזבז זמן על מענה לפניות ראשוניות ותיאום פגישות",
        solution: "סוכן שיאסוף פרטים, יענה על שאלות נפוצות ויקבע פגישות ייעוץ אוטומטית",
        result: "רק לידים איכותיים מגיעים אליך, כבר עם כל הפרטים הרלוונטיים",
      },
    ],
  },
  {
    audience: "חנויות אונליין",
    stories: [
      {
        challenge: "לקוחות שואלים על מוצרים, מחירים, זמני אספקה ומלאי",
        solution: "סוכן שישלח קטלוג מוצרים, יענה על שאלות ויעדכן במבצעים",
        result: "המרה גבוהה יותר, פחות נטישת עגלה, ויותר מכירות",
      },
    ],
  },
  {
    audience: "קבלנים ובעלי מקצוע",
    stories: [
      {
        label: "קבלן שיפוצים",
        challenge: "עובדים באתר ולא יכולים לענות לטלפון, וכל שיחה שלא נענית היא עבודה שהולכת למתחרה",
        solution: "סוכן קולי שעונה במקומכם, אוסף פרטי עבודה וכתובת, וקובע ביקור להצעת מחיר",
        result: "חוזרים מהאתר עם רשימת פניות מסודרת וביקורים ביומן, במקום שיחות שהוחמצו",
      },
      {
        label: "חלונות ודלתות",
        challenge:
          "מתקשרים לבקש הצעת מחיר על חלונות בזמן שאתם באמצע התקנה אצל לקוח אחר, ומי שלא נענה מתקשר למתקין הבא",
        solution:
          "הסוכן שואל כמה חלונות, איזה סוג ובאיזו עיר, וקובע ביקור מדידה. לקוח קיים מזוהה בשמו, ואתם מקבלים בוואטסאפ הודעה שהוא ביקש שתחזרו אליו",
        result:
          "יומן מדידות מסודר, פניות חדשות עם כל הפרטים, ולקוחות קיימים שמקבלים שיחה חוזרת במקום להמתין",
      },
      {
        label: "חשמלאים",
        challenge: "תקלה בלוח או חשמל שנפל קורים בכל שעה, ואתם בתוך קיר או על סולם ולא יכולים לענות",
        solution:
          "הסוכן מברר מה קרה, מסמן פניות דחופות ושולח לכם אותן מיד. עבודות רגילות נקבעות ביומן",
        result: "אתם יודעים מה דחוף וממה אפשר לחכות, בלי להפסיק עבודה כדי לבדוק הודעה",
      },
      {
        label: "טכנאי מזגנים",
        challenge: "בקיץ הטלפון לא מפסיק: תקלות, ניקוי והתקנות. אי אפשר לענות לכולם, והלקוח מתקשר למי שעונה",
        solution:
          "הסוכן מברר את סוג המזגן והתקלה, שואל אם זה דחוף וקובע ביקור. לקוחות קבועים מזוהים, והבקשה שתחזרו אליהם מגיעה אליכם בוואטסאפ",
        result: "מתחילים את היום עם סדר ברור לפי עיר ודחיפות, ולא עם רשימה של שיחות שפספסתם",
      },
      {
        label: "אינסטלטורים",
        challenge: "צנרת שנסדקת לא מחכה לשעות עבודה, ואתם כבר מתחת לכיור אצל לקוח אחר",
        solution:
          "הסוכן מברר אם יש נזילה פעילה, אוסף כתובת וטלפון ומסמן את הפנייה כדחופה. פניות שאינן דחופות נקבעות לביקור",
        result: "הפניות הדחופות מגיעות אליכם ראשונות, והלקוח לא נשאר לבד עם נזילה וטלפון שמצלצל",
      },
    ],
  },
  {
    audience: 'סוכנויות נדל"ן',
    stories: [
      {
        challenge: "מתקשרים ושואלים על נכסים, מחירים וזמינות לצפייה בכל שעה",
        solution: "סוכן ששולח פרטי נכסים, תמונות ומחירים, ומתאם צפיות בלוח הזמנים שלך אוטומטית",
        result: "יותר צפיות בפועל, פחות זמן על מענה טלפוני, ולידים ממוינים לפי רצינות",
      },
    ],
  },
]

// Every story gets its own slide, so autoplay and the tabs share one index.
interface Slide extends Story {
  tab: number
  audience: string
}

const SLIDES: Slide[] = USE_CASES.flatMap((useCase, tab) =>
  useCase.stories.map((story) => ({ ...story, tab, audience: useCase.audience })),
)
const TAB_START = USE_CASES.map((_, tab) => SLIDES.findIndex((slide) => slide.tab === tab))

const STEPS: { key: "challenge" | "solution" | "result"; label: string; icon: LucideIcon }[] = [
  { key: "challenge", label: "האתגר", icon: AlertTriangle },
  { key: "solution", label: "הפתרון", icon: Wand2 },
  { key: "result", label: "התוצאה", icon: TrendingUp },
]

const AUTOPLAY_INTERVAL_MS = 4500

// Replaces the old embla autoplay carousel (dimmed neighbour cards sliding
// past) with a tab switcher: pick an industry, its 3-step story swaps in.
// Cycles on its own so the section has life without being asked — but pauses
// the moment a visitor is actually reading it (hover) so autoplay never
// yanks a card out from under someone mid-read, and sits still entirely for
// prefers-reduced-motion.
export function UseCasesSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const active = SLIDES[activeIndex]

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length)
    }, AUTOPLAY_INTERVAL_MS)
    return () => clearInterval(id)
    // Re-armed on every activeIndex change — including a manual tab click —
    // so picking a tab by hand always buys a full fresh interval instead of
    // autoplay silently overriding the choice moments later.
  }, [activeIndex, isPaused, prefersReducedMotion])

  return (
    <section id="use-cases" className="bg-ran-surface-light py-24">
      <SectionContainer>
        <Reveal className="mb-14 space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
            דוגמאות שימוש
          </p>
          <h2
            className="font-extrabold text-ran-text-on-light"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.015em" }}
          >
            איך זה עוזר בפועל
          </h2>
        </Reveal>

        <Reveal>
          {/* industry picker — a sliding pill (layoutId) tracks the active tab,
              horizontally scrollable on mobile since 6 labels don't fit a
              narrow viewport without wrapping into a second, misaligned row */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
            {USE_CASES.map((useCase, index) => {
              const isActive = index === active.tab
              return (
                <button
                  key={useCase.audience}
                  type="button"
                  onClick={() => setActiveIndex(TAB_START[index])}
                  aria-current={isActive}
                  className={cn(
                    "relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    isActive ? "text-white" : "text-ran-text-on-light-muted hover:text-ran-text-on-light"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="use-case-pill"
                      className="absolute inset-0 rounded-full bg-ran-text-on-light"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{useCase.audience}</span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mt-8 overflow-hidden rounded-3xl border border-ran-glass-border-light bg-ran-surface-light-raised p-6 shadow-[0_24px_60px_-24px_rgba(17,17,17,0.16)] md:p-10"
        >
          {/* trade picker, only on a tab that holds several stories */}
          {USE_CASES[active.tab].stories.length > 1 && (
            <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {USE_CASES[active.tab].stories.map((story, i) => {
                const slideIndex = TAB_START[active.tab] + i
                const isOn = slideIndex === activeIndex
                return (
                  <button
                    key={story.label}
                    type="button"
                    onClick={() => setActiveIndex(slideIndex)}
                    aria-current={isOn}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      isOn
                        ? "border-ran-text-on-light bg-ran-text-on-light text-white"
                        : "border-ran-glass-border-light text-ran-text-on-light-muted hover:text-ran-text-on-light"
                    )}
                  >
                    {story.label}
                  </button>
                )
              })}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* left-to-right like the flow diagrams elsewhere on the page —
                  same convention, same reasoning: a challenge → solution →
                  result chain reads as a process, and processes read
                  left-to-right by near-universal convention even on an RTL
                  page (the reference this whole flow-diagram language is
                  built on made the identical call). */}
              <div dir="ltr" className="grid gap-4 md:grid-cols-3">
                {STEPS.map((step, i) => {
                  const Icon = step.icon
                  const isResult = step.key === "result"
                  return (
                    <div key={step.key} className="relative">
                      <div
                        dir="rtl"
                        className={cn(
                          "flex h-full flex-col gap-3 rounded-2xl border p-5",
                          isResult
                            ? "border-ran-text-on-light bg-ran-text-on-light text-white"
                            : "border-ran-glass-border-light bg-ran-surface-subtle text-ran-text-on-light"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full border",
                            isResult ? "border-white/25 text-white" : "border-ran-glass-border-light text-ran-text-on-light"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <p
                          className={cn(
                            "text-xs font-semibold uppercase tracking-[0.1em]",
                            isResult ? "text-white/70" : "text-ran-text-on-light-muted"
                          )}
                        >
                          {step.label}
                        </p>
                        <p
                          className={cn(
                            "text-sm leading-relaxed",
                            isResult ? "text-white/90" : "text-ran-text-on-light-muted"
                          )}
                        >
                          {active[step.key]}
                        </p>
                      </div>
                      {i < STEPS.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute top-1/2 -right-3 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-ran-glass-border-light bg-ran-surface-light-raised text-ran-text-on-light-muted md:flex"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>

              <p dir="rtl" className="mt-6 text-sm font-semibold text-ran-text-on-light">
                {active.audience}
                {active.label ? ` · ${active.label}` : ""}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </SectionContainer>
    </section>
  )
}
