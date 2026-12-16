import { Building2, ChefHat, Dumbbell, Gem, HardHat, Sparkles, Stethoscope, Wind, Zap } from "lucide-react"

import { Band } from "@/components/site/kit"

/* The nine fields the CRM demo workspace ships with, as a quiet strip in the
   place where a logo wall would go: there are no client logos yet, and none
   are invented. Plain CSS loop: the list renders twice and slides by -50%. */
const INDUSTRIES = [
  { icon: HardHat, label: "קבלנים ובעלי מקצוע" },
  { icon: Stethoscope, label: "מרפאות שיניים" },
  { icon: ChefHat, label: "שפים ומסעדות" },
  { icon: Wind, label: "טכנאי מזגנים" },
  { icon: Zap, label: "חשמלאים" },
  { icon: Sparkles, label: "מאפרות וקוסמטיקה" },
  { icon: Gem, label: "בוטיקי כלות" },
  { icon: Building2, label: "נדל״ן" },
  { icon: Dumbbell, label: "סטודיו כושר" },
]

function Row() {
  return (
    <ul className="flex shrink-0 items-center">
      {INDUSTRIES.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="mx-6 flex items-center gap-2.5 whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-black/35 md:mx-9 md:text-[20px]"
        >
          <Icon className="size-5 text-black/30" strokeWidth={1.8} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  )
}

export function IndustriesStrip() {
  return (
    <Band className="py-6 md:py-10">
      <div className="flex flex-col items-center gap-5 md:flex-row md:gap-10">
        <p className="shrink-0 text-center text-[13px] leading-snug text-ran-text-on-light-muted md:text-start">
          סוכן אחד,
          <br />
          כל סוגי העסקים
        </p>
        {/* dir=ltr on the whole subtree: an RTL ancestor around an over-wide LTR
            track strands half of it outside the viewport. */}
        <div
          dir="ltr"
          className="w-full min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
        >
          <div role="presentation" className="marquee-tape-track flex w-max">
            <Row />
            <Row />
          </div>
        </div>
      </div>
    </Band>
  )
}
