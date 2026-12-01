import { CalendarCheck, ClipboardList, PhoneIncoming, type LucideIcon } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"
import { SectionContainer } from "@/components/site/section-container"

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
      { from: "agent", text: "יש ביקור פנוי מחר ב-10:00 או ב-15:30. מה נוח?" },
    ],
    outcome: "ביקור נקבע · ליד חם",
  },
  {
    business: "מסעדות",
    role: "מארחת טלפונית",
    icon: PhoneIncoming,
    does: ["מקבלת הזמנות שולחן", "עונה על שעות, תפריט וכשרות", "רושמת בקשות מיוחדות"],
    call: [
      { from: "caller", text: "אפשר שולחן ל-6 ביום חמישי בשמונה?" },
      { from: "agent", text: "יש מקום ב-20:00. על איזה שם לרשום, ויש אלרגיות?" },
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
      { from: "agent", text: "מצאתי, מחר ב-11:00. פנוי ב׳ ב-11:00 או ה׳ ב-16:00." },
      { from: "caller", text: "ה׳ ב-16:00." },
    ],
    outcome: "תור הוזז · היומן עודכן",
  },
]

export function VoiceExamplesSection() {
  return (
    <section id="examples" className="bg-ran-surface-subtle py-24 md:py-28">
      <SectionContainer>
        <Reveal className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ran-text-on-light-muted">
            דוגמאות לסוכנים
          </p>
          <h2
            className="font-extrabold text-ran-text-on-light"
            style={{ fontSize: "var(--text-h2)", letterSpacing: "-0.025em", lineHeight: 1.1 }}
          >
            סוכן קולי לכל סוג עסק
          </h2>
          <p className="text-ran-text-on-light-muted" style={{ fontSize: "var(--text-body-lg)", lineHeight: 1.6 }}>
            אותה טכנולוגיה, מותאמת לשפה ולתהליך של העסק שלכם. כך נשמעת שיחה בשלושה תחומים.
          </p>
        </Reveal>

        <RevealGroup className="grid gap-5 md:grid-cols-3" stagger={0.1}>
          {EXAMPLES.map((example) => {
            const Icon = example.icon
            return (
              <RevealItem key={example.business} className="h-full">
                <article className="flex h-full flex-col rounded-3xl border border-ran-glass-border-light bg-ran-surface-light-raised p-6 text-right">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ran-text-on-light text-white">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-ran-text-on-light">{example.business}</h3>
                      <p className="text-sm text-ran-text-on-light-muted">{example.role}</p>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-1.5 text-sm text-ran-text-on-light-muted">
                    {example.does.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ran-text-on-light" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-1 flex-col gap-2 rounded-2xl bg-ran-surface-subtle p-3">
                    {example.call.map((line, i) => (
                      <p
                        key={i}
                        className={
                          line.from === "agent"
                            ? "self-end rounded-lg border-l-2 border-ran-text-on-light bg-ran-surface-light-raised px-3 py-2 text-[13.5px] leading-relaxed text-ran-text-on-light"
                            : "self-start rounded-lg border-r-2 border-ran-glass-border-light bg-ran-surface-light-raised px-3 py-2 text-[13.5px] leading-relaxed text-ran-text-on-light-muted"
                        }
                      >
                        {line.text}
                      </p>
                    ))}
                  </div>

                  <p className="mt-4 inline-flex w-fit items-center rounded-full bg-ran-text-on-light/[0.06] px-3 py-1 text-xs font-semibold text-ran-text-on-light">
                    {example.outcome}
                  </p>
                </article>
              </RevealItem>
            )
          })}
        </RevealGroup>

        <p className="mt-8 text-center text-xs text-ran-text-on-light-muted">
          דוגמאות להמחשה בלבד. שיחה מוקלטת אמיתית תתווסף בהמשך.
        </p>
      </SectionContainer>
    </section>
  )
}
