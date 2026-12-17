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
  /** brand = orange, dark = black; both run the full width of the phone grid. */
  look?: "brand" | "dark"
  /** Big faded word in the corner of a brand tile. */
  mark?: string
}

const FEATURES: Feature[] = [
  {
    icon: Clock,
    title: "הסוכנים שלך אף פעם לא ישנים",
    description: "גם בלילה, גם בשבת, גם בחג, הלקוחות שלך יקבלו מענה מיידי בכל זמן",
    look: "brand",
    mark: "24/7",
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
    look: "dark",
  },
]

export function FeaturesSection() {
  return (
    <Band id="why" className="py-6 md:py-10">
      <Reveal className="mb-8 md:mb-12">
        <Tag>היתרונות שלנו</Tag>
        <Heading lead="למה עסקים" faded="בוחרים בנפוץ'" className="mt-5" />
      </Reveal>

      {/* phone and tablet: a bento of small tiles (the orange and the black
          one run the full width) instead of six identical tall cards */}
      <RevealGroup className="grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-3" stagger={0.07}>
        {FEATURES.map((feature) => (
          <RevealItem
            key={feature.title}
            className={cn("h-full", feature.look && "col-span-2 lg:col-span-1")}
          >
            <FeatureCard feature={feature} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Band>
  )
}

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon
  const brand = feature.look === "brand"
  const dark = feature.look === "dark"
  const onColor = brand || dark
  return (
    <article
      className={cn(
        "group relative flex h-full min-h-[150px] flex-col justify-between gap-6 overflow-hidden p-4 transition-transform duration-300 hover:-translate-y-1 md:min-h-[290px] md:gap-10 md:p-7",
        brand &&
          "rounded-[1.75rem] bg-gradient-to-b from-ran-brand-hi via-ran-brand to-ran-brand-lo text-white shadow-[0_30px_50px_-28px_rgba(242,73,28,0.9),inset_0_1px_0_rgba(255,255,255,0.4)] md:rounded-[2rem]",
        dark && "n-card-dark",
        !onColor && "n-card",
        onColor && "p-5",
      )}
    >
      {brand && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 end-[-4rem] size-64 rounded-full bg-white/25 blur-3xl"
        />
      )}
      {dark && (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 start-[-3rem] size-56 rounded-full bg-ran-brand/35 blur-3xl"
        />
      )}
      {feature.mark && (
        <span
          aria-hidden
          dir="ltr"
          className="pointer-events-none absolute left-4 top-3 select-none text-[4.5rem] font-semibold leading-none tracking-[-0.06em] text-white/[0.16] md:text-[5.5rem]"
        >
          {feature.mark}
        </span>
      )}
      <span
        className={cn(
          "relative flex size-10 items-center justify-center rounded-2xl md:size-12",
          brand
            ? "bg-white text-ran-brand shadow-[0_10px_20px_-10px_rgba(0,0,0,0.4)]"
            : dark
              ? "bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_10px_20px_-10px_rgba(242,73,28,0.9)]"
              : "bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]",
        )}
      >
        <Icon className="size-[18px] md:size-5" aria-hidden />
      </span>
      <div className="relative">
        <h3
          className={cn(
            "font-medium leading-[1.25] tracking-[-0.02em]",
            onColor ? "text-[20px] md:text-[23px]" : "text-[15.5px] md:text-[23px]",
            onColor ? "text-white" : "text-ran-text-on-light",
          )}
        >
          {feature.title}
        </h3>
        <p
          className={cn(
            "mt-2 leading-[1.65] md:mt-2.5 md:text-[14.5px] md:leading-[1.7]",
            onColor ? "text-[14px]" : "text-[12.5px]",
            brand ? "text-white/85" : dark ? "text-white/60" : "text-ran-text-on-light-muted",
          )}
        >
          {feature.description}
        </p>
      </div>
    </article>
  )
}
