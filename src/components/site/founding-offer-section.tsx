import { Check } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Band, Heading } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"

/* The old "6 of 10 spots taken" meter was removed: the business has no signed
   clients to count yet, and a made-up scarcity counter is the fastest way to
   look like a fake company. Bring a real counter back only when it is true. */
const STEPS = [
  { title: "ייעוץ חינם", body: "שיחה קצרה על העסק, השיחות שמגיעות אליכם ומה הסוכן צריך לדעת." },
  { title: "הקמה אישית", body: "רן בונה את הסוכן, מחבר אותו ליומן ולדשבורד ומכוון אותו איתכם. 3 עד 7 ימי עבודה." },
  { title: "עולים לאוויר", body: "הסוכן מתחיל לענות. מעקב צמוד בשבועות הראשונים ועדכונים לפי מה ששומעים בשיחות." },
]

const INCLUDES = [
  "מענה לשיחות נכנסות תוך שניות, 24/7",
  "מערכת CRM מלאה כלולה",
  "עברית טבעית, לא תשובות רובוטיות",
  "איסוף פרטי לידים וקביעת תורים ביומן",
  "העברה אליכם כששאלה חורגת",
]

export function FoundingOfferSection() {
  return (
    <Band id="founding" className="py-6 md:py-10">
      <Reveal className="mb-8 md:mb-12">
        <Heading lead="מתחילים בחינם," faded="בלי להסתבך" className="mt-5" />
      </Reveal>

      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        {/* ── how it starts ─────────────────────────────────────── */}
        <Reveal className="h-full">
          <div className="n-card flex h-full flex-col p-6 md:min-h-[360px] md:p-9">
            <p className="text-[clamp(1.7rem,1.3rem+1.6vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.03em] text-ran-text-on-light">
                מהשיחה הראשונה
              <br />
              <span className="n-fade">ועד שהסוכן עונה</span>
            </p>
            <ol className="mt-8 divide-y divide-[rgba(11,21,51,0.08)]">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e8eefb] text-[14px] font-semibold text-ran-brand-lo">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[16px] font-semibold text-ran-text-on-light">{step.title}</p>
                    <p className="mt-1 text-[14.5px] leading-[1.7] text-ran-text-on-light-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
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
                <span className="rounded-full bg-ran-brand px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(36,87,230,0.9)]">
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
