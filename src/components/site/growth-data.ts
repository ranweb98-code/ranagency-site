import { Clock, Rocket, ShieldCheck, TrendingUp, type LucideIcon } from "lucide-react"

export const START_VALUE = 1200
export const END_VALUE = 98000
export const MONTH_COUNT = 13

export interface Benefit {
  icon: LucideIcon
  title: string
  description: string
}

export const BENEFITS: Benefit[] = [
  {
    icon: Clock,
    title: "חוסכים לך זמן יקר",
    description: "מאוטמים משימות חוזרות כדי שאתם והצוות תתפנו לצמיחה של העסק",
  },
  {
    icon: TrendingUp,
    title: "מגדילים הכנסות",
    description: "אוטומציות שממירות יותר לידים, סוגרות יותר עסקאות ומגדילות את שווי הלקוח",
  },
  {
    icon: Rocket,
    title: "גדלים בלי הגבלה",
    description: "המערכות שלנו גדלות יחד עם העסק שלכם בלי לייקר את העלויות",
  },
  {
    icon: ShieldCheck,
    title: "אמינות ובטיחות",
    description: "תשתית ברמה ארגונית, עם אבטחה ואמינות מהשורה הראשונה",
  },
]

export function clamp01(n: number) {
  return Math.min(1, Math.max(0, n))
}

export function formatAmount(p: number) {
  // Exponent < 1 eases OUT (quick at first, gentle near the end) instead of
  // easing IN — the old 1.9 exponent made the count accelerate the closer
  // it got to the end, which read as "shooting up too fast" right before
  // the pin released.
  const eased = Math.pow(clamp01(p), 0.65)
  const value = START_VALUE + (END_VALUE - START_VALUE) * eased
  return Math.round(value).toLocaleString("en-US")
}
