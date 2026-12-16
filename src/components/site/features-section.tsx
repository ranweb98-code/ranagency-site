import {
  BarChart3,
  Clock,
  Languages,
  Palette,
  TrendingUp,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { cn } from "@/lib/utils"

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const FEATURES: Feature[] = [
  {
    icon: Clock,
    title: "הסוכנים שלך אף פעם לא ישנים",
    description: "גם בלילה, גם בשבת, גם בחג, הלקוחות שלך יקבלו מענה מיידי בכל זמן",
  },
  {
    icon: UserCheck,
    title: "כל פנייה נענית, שום ליד לא נעלם",
    description:
      "כל פנייה נענית מיד, כל ליד מסווג ונאסף, וכל הזדמנות מנוצלת, גם כשאתה לא זמין",
  },
  {
    icon: TrendingUp,
    title: "פחות זמן על מענה חוזר",
    description:
      "במקום לענות על אותן שאלות שוב ושוב, הסוכנים יעשו את זה בשבילך, ותתפנה להתמקד בגדילה",
  },
  {
    icon: Languages,
    title: "מבין עברית טבעית",
    description:
      "הסוכנים שלנו משתמשים בטכנולוגיית AI מתקדמת שמבינה עברית בצורה טבעית ומדויקת",
  },
  {
    icon: BarChart3,
    title: "דע הכל על הלקוחות שלך",
    description:
      "קבל דוחות מפורטים על שיחות, לידים, המרות וביצועים, ותקבל החלטות מבוססות דאטה",
  },
  {
    icon: Palette,
    title: "נראה מצוין, מרגיש מקצועי",
    description:
      "כל הסוכנים והדשבורד שלנו מעוצבים בצורה מודרנית ומקצועית שתשדר אמינות ויוקרה",
  },
]

export function FeaturesSection() {
  return (
    <Band id="why" className="py-6 md:py-10">
      <Reveal className="mb-8 md:mb-12">
        <Tag>היתרונות שלנו</Tag>
        <Heading lead="למה עסקים" faded="בוחרים בנפוץ'" className="mt-5" />
      </Reveal>

      <RevealGroup className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3" stagger={0.07}>
        {FEATURES.map((feature, index) => (
          <RevealItem key={feature.title} className="h-full">
            <FeatureCard feature={feature} highlight={index === 1} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Band>
  )
}

function FeatureCard({ feature, highlight }: { feature: Feature; highlight: boolean }) {
  const Icon = feature.icon
  return (
    <article
      className={cn(
        "group relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden p-6 transition-transform duration-300 hover:-translate-y-1 md:min-h-[290px] md:p-7",
        highlight
          ? "rounded-[1.75rem] bg-gradient-to-b from-ran-brand-hi via-ran-brand to-ran-brand-lo text-white shadow-[0_30px_50px_-28px_rgba(242,73,28,0.9),inset_0_1px_0_rgba(255,255,255,0.4)] md:rounded-[2rem]"
          : "n-card",
      )}
    >
      {highlight && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 end-[-4rem] size-64 rounded-full bg-white/25 blur-3xl"
        />
      )}
      <span
        className={cn(
          "relative flex size-12 items-center justify-center rounded-2xl",
          highlight
            ? "bg-white text-ran-brand shadow-[0_10px_20px_-10px_rgba(0,0,0,0.4)]"
            : "bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="relative mt-10">
        <h3
          className={cn(
            "text-[21px] font-medium leading-[1.25] tracking-[-0.02em] md:text-[23px]",
            highlight ? "text-white" : "text-ran-text-on-light",
          )}
        >
          {feature.title}
        </h3>
        <p
          className={cn(
            "mt-2.5 text-[14.5px] leading-[1.7]",
            highlight ? "text-white/85" : "text-ran-text-on-light-muted",
          )}
        >
          {feature.description}
        </p>
      </div>
    </article>
  )
}
