"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AlertTriangle, ChevronRight, TrendingUp, Wand2, type LucideIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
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

// The story slides in from the side it came from.
const STORY_VARIANTS = {
  enter: (direction: number) => ({ opacity: 0, x: direction * -32 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * 32 }),
}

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
  const isPhone = useMediaQuery("(max-width: 767px)")
  const stripRef = useRef<HTMLDivElement>(null)
  // +1 after a step forward, -1 after a step back: which way the story slides.
  const [direction, setDirection] = useState(1)
  const active = SLIDES[activeIndex]

  const goTo = (next: number) => {
    const target = (next + SLIDES.length) % SLIDES.length
    setDirection(next >= activeIndex ? 1 : -1)
    setActiveIndex(target)
  }

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return
    const id = setInterval(() => {
      setDirection(1)
      setActiveIndex((prev) => (prev + 1) % SLIDES.length)
    }, AUTOPLAY_INTERVAL_MS)
    return () => clearInterval(id)
    // Re-armed on every activeIndex change — including a manual tab click —
    // so picking a tab by hand always buys a full fresh interval instead of
    // autoplay silently overriding the choice moments later.
  }, [activeIndex, isPaused, prefersReducedMotion])

  // The tab strip is a carousel: whichever tab is active glides to the middle.
  // Nothing happens on a screen wide enough to show every tab.
  useEffect(() => {
    const strip = stripRef.current
    if (!strip || strip.scrollWidth <= strip.clientWidth + 2) return
    const tab = strip.querySelector<HTMLElement>('[aria-current="true"]')
    if (!tab) return
    const box = strip.getBoundingClientRect()
    const rect = tab.getBoundingClientRect()
    const delta = rect.left + rect.width / 2 - (box.left + box.width / 2)
    strip.scrollTo({ left: strip.scrollLeft + delta, behavior: prefersReducedMotion ? "auto" : "smooth" })
  }, [active.tab, prefersReducedMotion])

  return (
    <Band id="use-cases" className="py-6 md:py-10">
      <div className="n-panel px-4 py-10 md:px-10 md:py-16">
        <Reveal className="mb-8 flex flex-col items-start justify-between gap-5 md:mb-12 xl:flex-row xl:items-end">
          <div>
            <Tag tone="soft">דוגמאות שימוש</Tag>
            <Heading lead="איך זה עוזר" faded="בפועל" className="mt-5" />
          </div>
          {/* industry picker. Desktop: a capsule with a sliding black pill
              (layoutId). Phone: a full-bleed carousel, faded at both ends,
              where the active tab glides to the centre and carries a thin
              timer for the next auto-advance. */}
          {/* the strip scrolls sideways, which also clips it vertically: the bottom
              padding (given back by -mb) is room for the active tab's shadow, or
              it ends in a hard grey line */}
          <div
            ref={stripRef}
            className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#f1f1f1] p-1 shadow-[inset_0_1px_2px_rgba(17,17,17,0.06)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:max-w-none max-md:snap-x max-md:snap-proximity max-md:gap-2 max-md:rounded-none max-md:bg-transparent max-md:-mb-6 max-md:px-[30vw] max-md:pb-9 max-md:pt-3 max-md:shadow-none max-md:[mask-image:linear-gradient(to_right,transparent,#000_16%,#000_84%,transparent)]"
          >
            {USE_CASES.map((useCase, index) => {
              const isActive = index === active.tab
              return (
                <button
                  key={useCase.audience}
                  type="button"
                  onClick={() => goTo(TAB_START[index])}
                  aria-current={isActive}
                  className={cn(
                    "relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-[color,scale,opacity,background-color] duration-300 max-md:snap-center max-md:px-5 max-md:py-3 max-md:text-[14px]",
                    isActive
                      ? "text-white max-md:bg-[#111] max-md:shadow-[0_12px_22px_-12px_rgba(0,0,0,0.7)]"
                      : "text-ran-text-on-light-muted hover:text-ran-text-on-light max-md:scale-[0.94] max-md:bg-[#f1f1f1] max-md:opacity-80",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="use-case-pill"
                      className="absolute inset-0 rounded-full bg-[#111] shadow-[0_8px_16px_-8px_rgba(0,0,0,0.6)] max-md:hidden"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{useCase.audience}</span>
                  {isActive && !prefersReducedMotion && (
                    <span
                      key={activeIndex}
                      aria-hidden
                      className="snap-dot-fill absolute inset-x-5 bottom-1.5 h-[2px] origin-right rounded-full bg-ran-brand"
                      style={{
                        animationDuration: `${AUTOPLAY_INTERVAL_MS}ms`,
                        animationPlayState: isPaused ? "paused" : "running",
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </Reveal>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="n-card-soft relative overflow-hidden p-4 md:p-8"
        >
          {/* trade picker, only on a tab that holds several stories */}
          {USE_CASES[active.tab].stories.length > 1 && (
            <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {USE_CASES[active.tab].stories.map((story, i) => {
                const slideIndex = TAB_START[active.tab] + i
                const isOn = slideIndex === activeIndex
                return (
                  <button
                    key={story.label}
                    type="button"
                    onClick={() => goTo(slideIndex)}
                    aria-current={isOn}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors",
                      isOn
                        ? "bg-white text-ran-text-on-light shadow-[0_6px_14px_-8px_rgba(17,17,17,0.4)]"
                        : "text-ran-text-on-light-muted hover:text-ran-text-on-light"
                    )}
                  >
                    {story.label}
                  </button>
                )
              })}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={activeIndex}
              custom={direction}
              variants={STORY_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              // phone: the story itself can be swiped. In this RTL page a
              // swipe to the right moves on to the next one, like the other
              // carousels.
              drag={isPhone ? "x" : false}
              dragDirectionLock
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragStart={() => setIsPaused(true)}
              onDragEnd={(_, info) => {
                setIsPaused(false)
                if (info.offset.x > 48 || info.velocity.x > 500) goTo(activeIndex + 1)
                else if (info.offset.x < -48 || info.velocity.x < -500) goTo(activeIndex - 1)
              }}
            >
              {/* left-to-right like the flow diagrams elsewhere on the page:
                  a challenge, solution, result chain reads as a process, and
                  processes read left-to-right by near-universal convention
                  even on an RTL page. */}
              <div dir="ltr" className="grid gap-2.5 md:grid-cols-3 md:gap-4">
                {STEPS.map((step, i) => {
                  const Icon = step.icon
                  const isResult = step.key === "result"
                  return (
                    <div key={step.key} className="relative">
                      <div
                        dir="rtl"
                        className={cn(
                          "flex h-full flex-col gap-2 rounded-[1.4rem] p-4 md:min-h-[220px] md:gap-3 md:rounded-[1.5rem] md:p-6",
                          isResult
                            ? "bg-gradient-to-b from-ran-brand-hi via-ran-brand to-ran-brand-lo text-white shadow-[0_26px_44px_-26px_rgba(242,73,28,0.9),inset_0_1px_0_rgba(255,255,255,0.4)]"
                            : "bg-white text-ran-text-on-light shadow-[var(--shadow-card)]"
                        )}
                      >
                        <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-3">
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-2xl md:size-10",
                              isResult ? "bg-white text-ran-brand" : "bg-black/[0.05] text-ran-text-on-light"
                            )}
                          >
                            <Icon className="size-[18px]" />
                          </span>
                          <p
                            className={cn(
                              "text-[13px] font-semibold",
                              isResult ? "text-white/80" : "text-ran-text-on-light-muted"
                            )}
                          >
                            {step.label}
                          </p>
                        </div>
                        <p
                          className={cn(
                            "text-[15px] leading-[1.7]",
                            isResult ? "text-white" : "text-ran-text-on-light"
                          )}
                        >
                          {active[step.key]}
                        </p>
                      </div>
                      {i < STEPS.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute top-1/2 -right-3.5 z-10 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ran-text-on-light-muted shadow-[0_6px_14px_-6px_rgba(17,17,17,0.35)] md:flex"
                        >
                          <ChevronRight className="size-3.5" />
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>

              <p dir="rtl" className="mt-5 text-[13.5px] font-semibold text-ran-text-on-light">
                {active.audience}
                {active.label ? ` · ${active.label}` : ""}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Band>
  )
}
