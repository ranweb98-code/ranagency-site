import { Reveal } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"
import { cn } from "@/lib/utils"

interface Service {
  title: string
  text: string
  chips: string[]
  tone: "dark" | "light"
}

// Everything here is already a claim somewhere else on the site (FAQ, offer,
// CRM demo); this is the same list as numbered cards.
const SERVICES: Service[] = [
  {
    title: "סוכן קולי",
    text: "עונה לכל שיחה נכנסת בעברית טבעית, בכל שעה, וקובע תורים וביקורים ישירות ביומן.",
    chips: ["מענה תוך שניות, 24/7", "עברית טבעית", "העברה אליכם כשצריך"],
    tone: "dark",
  },
  {
    title: "סיווג לידים",
    text: "כל מתקשר נשאל את מה שחשוב לעסק שלכם, וכל ליד מסומן חם או קר עוד לפני שאתם חוזרים אליו.",
    chips: ["איסוף פרטים וצורך", "סטטוס חם או קר", "סיכום קצר לכל שיחה"],
    tone: "light",
  },
  {
    title: "דשבורד CRM",
    text: "כל שיחה נכנסת אוטומטית למקום אחד: הקלטה, תמלול, סיכום ותוצאה, בלי לעבור בין אפליקציות.",
    chips: ["סיכום AI", "תמלול עם זמנים", "נקבע, ממתין לחזרה, מתעניין"],
    tone: "light",
  },
  {
    title: "הקמה וליווי",
    text: "אנחנו מקימים את הסוכן, מחברים אותו לדשבורד ומדריכים אתכם. בדרך כלל באוויר תוך 3 עד 7 ימי עבודה.",
    chips: ["הקמה מלאה על ידינו", "הדרכה על הדשבורד", "עדכונים סמוך להשקה"],
    tone: "light",
  },
]

export function ServicesSection() {
  return (
    <Band id="services" className="py-6 md:py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <Tag>השירותים</Tag>
          <Heading lead="שירות מקצה לקצה," faded="לעסק שמדבר" className="mt-5" />
          <p className="mt-5 max-w-sm text-[15px] leading-[1.75] text-ran-text-on-light-muted md:text-[17px]">
            מהשיחה הראשונה של הלקוח ועד התור ביומן: הכל מחובר, הכל מתועד, ואתם רק מקבלים את התוצאה.
          </p>
          <PillLink href="#contact" variant="dark" arrow className="mt-8">
            קבעו ייעוץ חינם
          </PillLink>
        </Reveal>

        <ol className="relative flex flex-col gap-3 md:gap-4">
          {SERVICES.map((service, i) => {
            const dark = service.tone === "dark"
            return (
              <li
                key={service.title}
                className="md:sticky"
                style={{ top: `calc(6.5rem + ${i} * 4.4rem)` }}
              >
                <Reveal>
                  <article
                    className={cn(
                      "flex min-h-[220px] flex-col justify-between p-6 md:min-h-[300px] md:p-9",
                      dark ? "n-card-dark" : "n-card",
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3
                        className={cn(
                          "text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] font-medium leading-[1.1] tracking-[-0.025em]",
                          dark ? "text-white" : "text-ran-text-on-light",
                        )}
                      >
                        {service.title}
                      </h3>
                      <span
                        dir="ltr"
                        className={cn(
                          "pt-1 text-[15px] font-medium tabular-nums",
                          dark ? "text-white/45" : "text-black/35",
                        )}
                      >
                        ({String(i + 1).padStart(2, "0")})
                      </span>
                    </div>

                    <div>
                      <p
                        className={cn(
                          "max-w-lg text-[15px] leading-[1.75] md:text-[16px]",
                          dark ? "text-white/60" : "text-ran-text-on-light-muted",
                        )}
                      >
                        {service.text}
                      </p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {service.chips.map((chip) => (
                          <li
                            key={chip}
                            className={cn(
                              "rounded-full px-3.5 py-2 text-[13px] font-medium",
                              dark
                                ? "bg-white/[0.08] text-white/85 ring-1 ring-white/10"
                                : "bg-black/[0.05] text-ran-text-on-light",
                            )}
                          >
                            {chip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </Band>
  )
}
