import { CalendarCheck, CheckCircle2, Phone } from "lucide-react"

import { PillLink } from "@/components/site/pill-link"

/** One sample call, written for the page (not a real customer). */
const TURNS: { who: "agent" | "caller"; text: string }[] = [
  { who: "agent", text: "היי, מה נשמע? קור מזגנים. צריך עזרה במשהו?" },
  { who: "caller", text: "המזגן בסלון מטפטף מים, אפשר שיבוא טכנאי?" },
  { who: "agent", text: "בטח. באיזו עיר אתה, ואיך קוראים לך?" },
  { who: "caller", text: "יוסי, ברמת גן." },
  { who: "agent", text: "יש לי מקום מחר ברבע לשלוש. מתאים?" },
]

const TICKET: [string, string][] = [
  ["שם", "יוסי"],
  ["עיר", "רמת גן"],
  ["תקלה", "מזגן מטפטף"],
  ["תור", "מחר, רבע לשלוש"],
]

/** The product, running: a call on one side and the lead it created on the other. */
function CallCard() {
  return (
    <div
      className="n-panel w-full overflow-hidden"
      role="img"
      aria-label="דוגמה לשיחה שהסוכן מנהל, והליד שנוצר ממנה"
    >
      <div className="flex items-center justify-between border-b border-[rgba(11,21,51,0.08)] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-ran-brand text-white">
            <Phone className="size-4" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold text-ran-text-on-light">שיחה נכנסת</p>
            <p className="flex items-center gap-2 text-[12px] text-ran-text-on-light-muted">
              הסוכן עונה
              <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="hero-wave-bar w-[2px] rounded-full bg-ran-brand"
                    style={{ animationDelay: `${i * 0.13}s` }}
                  />
                ))}
              </span>
            </p>
          </div>
        </div>
        <span className="whitespace-nowrap rounded-md bg-[#eef2fa] px-2.5 py-1 text-[12px] font-medium text-ran-text-on-light-muted">
          דוגמה להמחשה
        </span>
      </div>

      <div className="grid md:grid-cols-[1.25fr_1fr]">
        <ol className="flex flex-col gap-2.5 px-5 py-5">
          {TURNS.map((t, i) => (
            <li
              key={i}
              className={
                t.who === "agent"
                  ? "max-w-[88%] self-start rounded-xl rounded-ss-sm bg-[#eef2fa] px-3.5 py-2.5 text-[14px] leading-[1.55] text-ran-text-on-light"
                  : "max-w-[88%] self-end rounded-xl rounded-se-sm bg-ran-brand px-3.5 py-2.5 text-[14px] leading-[1.55] text-white"
              }
            >
              {t.text}
            </li>
          ))}
        </ol>

        <div className="border-t border-[rgba(11,21,51,0.08)] bg-[#f7f9fd] px-5 py-5 md:border-s md:border-t-0">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-ran-text-on-light">
            <CheckCircle2 className="size-4 text-ran-brand" aria-hidden />
            ליד חדש נוצר
          </p>
          <dl className="mt-3 divide-y divide-[rgba(11,21,51,0.08)] text-[14px]">
            {TICKET.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
                <dt className="whitespace-nowrap text-ran-text-on-light-muted">{k}</dt>
                <dd className="font-medium text-ran-text-on-light">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-[13px] text-ran-text-on-light ring-1 ring-[rgba(11,21,51,0.1)]">
            <CalendarCheck className="size-4 shrink-0 text-ran-brand" aria-hidden />
            התור נכנס ליומן, והליד ב-CRM
          </p>
        </div>
      </div>
    </div>
  )
}

/** Only things that are true today: no client counts, no logos, no made-up numbers. */
const PROOF: { title: string; body: string }[] = [
  { title: "עברית טבעית", body: "מדברת כמו נציג, לא כמו תפריט קולי" },
  { title: "24/7, גם בשבת", body: "כל שיחה נענית, גם באמצע הלילה" },
  { title: "CRM כלול", body: "כל ליד וסיכום שיחה במקום אחד" },
  { title: "הקמה אישית", body: "רן בונה ומכוון את הסוכן איתך" },
]

function ProofStrip() {
  return (
    <ul className="hero-rise [--d:0.45s] mx-auto mt-12 grid w-full max-w-[1240px] grid-cols-2 overflow-hidden rounded-2xl bg-white ring-1 ring-[rgba(11,21,51,0.1)] md:mt-16 lg:grid-cols-4">
      {PROOF.map((p, i) => (
        <li
          key={p.title}
          className={
            "px-5 py-5 md:px-7 md:py-6 " +
            (i % 2 === 1 ? "border-s border-[rgba(11,21,51,0.08)] " : "") +
            (i > 1 ? "border-t border-[rgba(11,21,51,0.08)] lg:border-t-0 " : "") +
            (i > 0 ? "lg:border-s" : "")
          }
        >
          <p className="text-[15px] font-semibold text-ran-text-on-light md:text-[17px]">{p.title}</p>
          <p className="mt-1 text-[13px] leading-[1.6] text-ran-text-on-light-muted md:text-[14px]">{p.body}</p>
        </li>
      ))}
    </ul>
  )
}

export function HeroSection() {
  return (
    <section className="px-4 pb-10 pt-28 md:px-6 md:pb-16 md:pt-36">
      <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="flex flex-col items-start">
          {/* No entrance animation on the headline: it is the page's largest paint. */}
          <h1 className="max-w-xl text-balance text-[clamp(2.4rem,1.7rem+3.2vw,4.4rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ran-text-on-light">
            כל שיחה לעסק שלך נענית. כל ליד נשמר.
          </h1>

          <p className="hero-rise [--d:0.15s] mt-5 max-w-lg text-[16px] leading-[1.75] text-ran-text-on-light-muted md:text-[18px]">
            סוכן קולי בעברית עונה במקומך 24/7, מברר מה הלקוח צריך, קובע תור ביומן, ומעביר הכל לדשבורד
            CRM אחד.
          </p>

          <div className="hero-rise [--d:0.25s] mt-8 flex flex-wrap items-center gap-3">
            <PillLink href="#contact" variant="dark">
              קבעו ייעוץ חינם
            </PillLink>
            <PillLink href="#hear" variant="light">
              הכירו את הסוכנים
            </PillLink>
          </div>

          <p className="hero-rise [--d:0.35s] mt-6 text-[14px] text-ran-text-on-light-muted">
            עובד גם בשבת וגם באמצע הלילה. בונים סוכן לכל תחום: מזגנים וחשמל, קבלנים, מסעדות ועוד.
          </p>
        </div>

        <div className="hero-rise [--d:0.2s]">
          <CallCard />
        </div>
      </div>
      <ProofStrip />
    </section>
  )
}
