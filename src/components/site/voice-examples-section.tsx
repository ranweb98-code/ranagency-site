import { CalendarCheck, ClipboardList, PhoneIncoming, type LucideIcon } from "lucide-react"

import { Check } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SnapCarousel } from "@/components/motion/snap-carousel"
import { Band, Heading, Tag } from "@/components/site/kit"
import { cn } from "@/lib/utils"

// On the phone each call plays out when its card is the centred one: the
// bubbles (and the outcome chip) rise in one after another, using --d as their
// delay, and drop back when the card moves away. From md up they are just there.
const BUBBLE_STAGE =
  "max-md:translate-y-3 max-md:scale-95 max-md:opacity-0 max-md:transition-[opacity,translate,scale] max-md:duration-500 motion-reduce:max-md:transition-none max-md:group-data-[active=true]/slide:translate-y-0 max-md:group-data-[active=true]/slide:scale-100 max-md:group-data-[active=true]/slide:opacity-100 max-md:group-data-[active=true]/slide:[transition-delay:var(--d)] motion-reduce:max-md:translate-y-0 motion-reduce:max-md:scale-100 motion-reduce:max-md:opacity-100"

interface Line {
  from: "caller" | "agent"
  text: string
}

interface VoiceExample {
  business: string
  role: string
  icon: LucideIcon
  does: string[]
  call: Line[]
  outcome: string
}

// Sample exchanges written for this page. They illustrate what each agent is
// built to do; they are not recordings or results from real customers.
const EXAMPLES: VoiceExample[] = [
  {
    business: "קבלנים ובעלי מקצוע",
    role: "מזכירה שעונה כשאתם באתר",
    icon: ClipboardList,
    does: ["אוספת פרטי עבודה וכתובת", "קובעת ביקור להצעת מחיר", "מסמנת תקלות דחופות"],
    call: [
      { from: "caller", text: "יש לי נזילה מתחת לכיור, אפשר שמישהו יבוא?" },
      { from: "agent", text: "בטח. באיזו עיר ומה הכתובת?" },
      {
        from: "agent",
        text: "יש ביקור פנוי מחר בעשר בבוקר או בשלוש וחצי. מה נוח?",
      },
    ],
    outcome: "ביקור נקבע · ליד חם",
  },
  {
    business: "מסעדות",
    role: "מארחת טלפונית",
    icon: PhoneIncoming,
    does: ["מקבלת הזמנות שולחן", "עונה על שעות, תפריט וכשרות", "רושמת בקשות מיוחדות"],
    call: [
      { from: "caller", text: "אפשר שולחן לשישה ביום חמישי בשמונה?" },
      {
        from: "agent",
        text: "יש מקום בשמונה בערב. על איזה שם לרשום, ויש אלרגיות?",
      },
      { from: "caller", text: "על שם לוי, בלי אגוזים." },
    ],
    outcome: "הזמנה נרשמה · ה׳ 20:00 · 6 סועדים",
  },
  {
    business: "מכונים וקליניקות",
    role: "מזכירת קליניקה",
    icon: CalendarCheck,
    does: ["קובעת, מזיזה ומבטלת תורים", "עונה על מחירים והכנה לטיפול", "שולחת תזכורת לפני התור"],
    call: [
      { from: "caller", text: "אני צריכה להזיז את התור של מחר." },
      {
        from: "agent",
        text: "מצאתי, מחר באחת עשרה. פנוי ביום שני באחת עשרה או ביום חמישי בארבע אחר הצהריים.",
      },
      { from: "caller", text: "חמישי בארבע." },
    ],
    outcome: "תור הוזז · היומן עודכן",
  },
]

export function VoiceExamplesSection() {
  return (
    <Band id="examples" className="py-6 md:py-10">
      <Reveal className="mb-8 flex flex-col items-start justify-between gap-5 md:mb-12 md:flex-row md:items-end">
        <div>
          <Tag>דוגמאות לסוכנים</Tag>
          <Heading lead="סוכן קולי" faded="לכל סוג עסק" className="mt-5" />
        </div>
        <p className="max-w-sm text-[15px] leading-[1.75] text-ran-text-on-light-muted md:text-[17px]">
          אותה טכנולוגיה, מותאמת לשפה ולתהליך של העסק שלכם. כך נשמעת שיחה בשלושה תחומים.
        </p>
      </Reveal>

      {/* phone: a swipe row where each call "plays" when its card is centred */}
      <SnapCarousel
        label="דוגמאות לשיחות"
        className="md:grid md:grid-cols-3 md:gap-4"
        itemClassName="flex md:h-full"
        slideWidth="86vw"
        autoplayMs={7500}
      >
        {EXAMPLES.map((example, index) => {
          const Icon = example.icon
          return (
            <article
              key={example.business}
              className="n-card flex h-full w-full flex-col p-5 text-right md:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-ran-text-on-light">
                    {example.business}
                  </h3>
                  <p className="mt-1 text-[14px] text-ran-text-on-light-muted">{example.role}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]">
                  <Icon className="size-5" aria-hidden />
                </span>
              </div>

              <ul className="mt-5 space-y-2 text-[14px] text-ran-text-on-light-muted">
                {example.does.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-[8px] size-1.5 shrink-0 rounded-full bg-ran-brand" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-1 flex-col gap-2 rounded-[1.4rem] bg-[#f4f4f4] p-3">
                {example.call.map((line, i) => (
                  <p
                    key={i}
                    style={{ "--d": `${300 + i * 750}ms` } as React.CSSProperties}
                    className={cn(
                      BUBBLE_STAGE,
                      line.from === "agent"
                        ? "self-end rounded-2xl rounded-es-md bg-[#111] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white"
                        : "self-start rounded-2xl rounded-ss-md bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ran-text-on-light shadow-[0_1px_2px_rgba(17,17,17,0.06)]",
                    )}
                  >
                    {line.text}
                  </p>
                ))}
              </div>

              <p
                style={
                  {
                    "--d": `${300 + example.call.length * 750}ms`,
                  } as React.CSSProperties
                }
                className={cn(
                  BUBBLE_STAGE,
                  "mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-ran-brand/10 px-3.5 py-2 text-[13px] font-semibold text-ran-brand-lo",
                )}
              >
                <Check className="size-4" strokeWidth={3} aria-hidden />
                {example.outcome}
              </p>
              <span className="sr-only">
                דוגמה {index + 1} מתוך {EXAMPLES.length}
              </span>
            </article>
          )
        })}
      </SnapCarousel>

      <p className="mt-6 text-center text-xs text-ran-text-on-light-muted">
        דוגמאות להמחשה בלבד. שיחה מוקלטת אמיתית תתווסף בהמשך.
      </p>
    </Band>
  )
}
