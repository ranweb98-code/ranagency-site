import { Check } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"

/* The one number to change when a seat goes. It is a claim about real
   availability, not decoration — a counter that never moves, or one that
   moves on its own, is worse than no counter at all. */
const SPOTS_TAKEN = 6
const SPOTS_TOTAL = 10

const INCLUDES = [
  "מענה לשיחות נכנסות תוך שניות, 24/7",
  "מערכת CRM מלאה כלולה",
  "עברית טבעית, לא תשובות רובוטיות",
  "איסוף פרטי לידים וקביעת תורים ביומן",
  "העברה אליכם כששאלה חורגת",
]

export function FoundingOfferSection() {
  const spotsLeft = SPOTS_TOTAL - SPOTS_TAKEN
  const filledPercent = (SPOTS_TAKEN / SPOTS_TOTAL) * 100

  return (
    <Band id="founding" className="py-6 md:py-10">
      <Reveal className="mb-8 md:mb-12">
        <Tag>מחיר מייסדים</Tag>
        <Heading lead="מחיר מייסדים," faded="לעסקים הראשונים" className="mt-5" />
      </Reveal>

      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        {/* ── the meter ─────────────────────────────────────────── */}
        <Reveal className="h-full">
          <div className="n-card flex h-full flex-col justify-between p-6 md:min-h-[360px] md:p-9">
            <div>
              <p className="text-[clamp(1.7rem,1.3rem+1.6vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.03em] text-ran-text-on-light">
                נותרו {spotsLeft} מקומות
                <br />
                <span className="n-fade">מתוך {SPOTS_TOTAL}</span>
              </p>
              <p className="mt-4 max-w-sm text-[15px] leading-[1.75] text-ran-text-on-light-muted md:text-[16px]">
                העסקים הראשונים שעולים לאוויר נכנסים במחיר מייסדים, נעול ל-12 חודשים.
              </p>
            </div>

            <div className="mt-10">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-ran-text-on-light">
                  {SPOTS_TAKEN} מתוך {SPOTS_TOTAL} מקומות נתפסו
                </span>
                <span className="text-sm font-medium text-ran-text-on-light-muted">נותרו {spotsLeft}</span>
              </div>

              <div
                className="founding-track"
                role="img"
                aria-label={`${SPOTS_TAKEN} מתוך ${SPOTS_TOTAL} מקומות נתפסו`}
              >
                <div className="founding-fill" style={{ width: `${filledPercent}%` }} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ran-text-on-light-muted">
                מחיר המייסדים מותנה בהתחייבות ל-12 חודשים. בתשלום שנתי מראש, חודש נוסף חינם.
              </p>
            </div>
          </div>
        </Reveal>

        {/* TODO(pricing): the old per-channel prices (WhatsApp / Instagram /
            three-channel bundle with 500 voice minutes) no longer describe
            the offer. Ran has not set voice-only prices yet, so none are shown
            here; replace this card when he does. */}
        <Reveal delay={0.1} className="h-full">
          <div className="n-card-dark flex h-full flex-col justify-between p-6 text-right md:min-h-[360px] md:p-9">
            <div>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] font-medium leading-[1.1] tracking-[-0.025em]">
                  סוכן קולי
                </h3>
                <span className="rounded-full bg-ran-brand px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(242,73,28,0.9)]">
                  מחיר מייסדים
                </span>
              </div>
              <p className="mt-2 text-[15px] text-white/55">לפי נפח השיחות והעסק. המחיר המדויק נקבע בייעוץ החינם.</p>

              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                {INCLUDES.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-ran-brand/20 text-ran-brand-hi">
                      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span className="text-[14.5px] text-white/75">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <PillLink href="#contact" variant="brand" arrow className="mt-9 self-start">
              לתפוס מקום
            </PillLink>
          </div>
        </Reveal>
      </div>
    </Band>
  )
}
