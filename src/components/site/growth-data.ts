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

// ── The growth curve, shared by the desktop chart and the phone card ─────────
export const CHART_W = 400
export const CHART_H = 150
const CURVE_P0 = { x: 6, y: 130 }
const CURVE_P1 = { x: 150, y: 116 }
const CURVE_P2 = { x: 270, y: 34 }
const CURVE_P3 = { x: 394, y: 12 }
export const CURVE_D = `M${CURVE_P0.x},${CURVE_P0.y} C${CURVE_P1.x},${CURVE_P1.y} ${CURVE_P2.x},${CURVE_P2.y} ${CURVE_P3.x},${CURVE_P3.y}`
export const CURVE_AREA_D = `${CURVE_D} L${CURVE_P3.x},${CHART_H} L${CURVE_P0.x},${CHART_H} Z`
export const CHART_ACCENT = "#f2491c" // the site accent: one colour for emphasis everywhere

export function cubicPoint(t: number) {
  const u = 1 - t
  const b0 = u * u * u
  const b1 = 3 * u * u * t
  const b2 = 3 * u * t * t
  const b3 = t * t * t
  return {
    x: b0 * CURVE_P0.x + b1 * CURVE_P1.x + b2 * CURVE_P2.x + b3 * CURVE_P3.x,
    y: b0 * CURVE_P0.y + b1 * CURVE_P1.y + b2 * CURVE_P2.y + b3 * CURVE_P3.y,
  }
}

