import { ClipboardList, Hammer, LifeBuoy, PhoneCall, Rocket, type LucideIcon } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { cn } from "@/lib/utils"

interface Step {
  icon: LucideIcon
  title: string
  description: string
}

const STEPS: Step[] = [
  {
    icon: PhoneCall,
    title: "שיחת ייעוץ ללא התחייבות",
    description:
      "נכיר, נבין את הצרכים שלך, נזהה הזדמנויות לאוטומציה ונבנה תוכנית פעולה מותאמת",
  },
  {
    icon: ClipboardList,
    title: "בונים תוכנית עבודה מפורטת",
    description:
      "נגדיר יחד את כל השאלות הנפוצות, התהליכים העסקיים והאוטומציות הנדרשות",
  },
  {
    icon: Hammer,
    title: "מקימים את הסוכן",
    description:
      "בונים את הסוכן הקולי, מחברים לדשבורד CRM אחד ובודקים שהכל עובד מושלם",
  },
  {
    icon: Rocket,
    title: "עולים לאוויר",
    description: "משיקים את המערכת, מדריכים אותך איך להשתמש, ועומדים לרשותך לכל שאלה",
  },
  {
    icon: LifeBuoy,
    title: "ממשיכים לצמוח יחד",
    description: "עוקבים אחרי הביצועים, מנתחים נתונים, משפרים ומשדרגים לפי הצורך",
  },
]

export function ProcessSection() {
  return (
    <Band id="process" className="py-6 md:py-10">
      <Reveal className="mb-8 md:mb-12">
        <Tag>תהליך העבודה</Tag>
        <Heading lead="מהשיחה הראשונה" faded="ועד ההשקה" className="mt-5" />
      </Reveal>

      <RevealGroup className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-5" stagger={0.08}>
        {STEPS.map((step, index) => {
          const Icon = step.icon
          const last = index === STEPS.length - 1
          return (
            <RevealItem key={step.title} className="h-full">
              <article
                className={cn(
                  "group relative flex h-full min-h-[220px] md:min-h-[300px] flex-col justify-between overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1 md:p-6",
                  last ? "n-card-dark" : "n-card",
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-2xl",
                      last
                        ? "bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_10px_20px_-10px_rgba(242,73,28,0.9)]"
                        : "bg-black/[0.05] text-ran-text-on-light",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span
                    dir="ltr"
                    className={cn(
                      "text-[44px] font-semibold leading-none tracking-[-0.05em]",
                      last ? "text-white/[0.14]" : "text-black/[0.07]",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-10">
                  <h3
                    className={cn(
                      "text-[19px] font-medium leading-[1.25] tracking-[-0.015em]",
                      last ? "text-white" : "text-ran-text-on-light",
                    )}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-[14px] leading-[1.7]",
                      last ? "text-white/60" : "text-ran-text-on-light-muted",
                    )}
                  >
                    {step.description}
                  </p>
                </div>
              </article>
            </RevealItem>
          )
        })}
      </RevealGroup>
    </Band>
  )
}
