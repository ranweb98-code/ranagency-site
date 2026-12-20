import {
  BellRing,
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  ClipboardList,
  Clock,
  MapPin,
  PhoneIncoming,
  StickyNote,
  TriangleAlert,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"

/** A piece of a spoken line. `{ hl }` is the detail the agent picks out of
 *  the sentence and files in the ticket, so it is marked as it lands. */
export type Part = string | { hl: string }

export interface Line {
  from: "caller" | "agent"
  parts: Part[]
}

/** One row of the lead ticket the agent fills in while the call goes on. */
export interface Field {
  label: string
  icon: LucideIcon
  value: string
  /** Index of the line after which this row fills in. */
  after: number
}

export interface VoiceExample {
  id: string
  business: string
  /** Short name for the tab. */
  short: string
  role: string
  icon: LucideIcon
  does: string[]
  call: Line[]
  fields: Field[]
  outcome: string
}

// Sample exchanges written for this page. They illustrate what each agent is
// built to do; they are not recordings or results from real customers.
// Times inside the spoken lines are words, as the agents say them; the ticket
// is a screen, so it uses digits.
export const EXAMPLES: VoiceExample[] = [
  {
    id: "contractors",
    business: "קבלנים ובעלי מקצוע",
    short: "קבלנים",
    role: "מזכירה שעונה כשאתם באתר",
    icon: ClipboardList,
    does: ["אוספת פרטי עבודה וכתובת", "קובעת ביקור להצעת מחיר", "מסמנת תקלות דחופות"],
    call: [
      { from: "caller", parts: ["יש לי ", { hl: "נזילה מתחת לכיור" }, ", אפשר שמישהו יבוא?"] },
      { from: "agent", parts: ["בטח. באיזו עיר ומה הכתובת?"] },
      { from: "caller", parts: [{ hl: "רעננה, הרצל ארבע עשרה" }, "."] },
      { from: "agent", parts: ["יש ביקור פנוי ", { hl: "מחר בעשר בבוקר" }, ". מתאים?"] },
    ],
    fields: [
      { label: "סוג התקלה", icon: Wrench, value: "נזילה מתחת לכיור", after: 0 },
      { label: "דחיפות", icon: TriangleAlert, value: "גבוהה", after: 0 },
      { label: "כתובת", icon: MapPin, value: "רעננה, הרצל 14", after: 2 },
      { label: "ביקור", icon: CalendarClock, value: "מחר · 10:00", after: 3 },
    ],
    outcome: "ביקור נקבע · ליד חם",
  },
  {
    id: "restaurants",
    business: "מסעדות",
    short: "מסעדות",
    role: "מארחת טלפונית",
    icon: PhoneIncoming,
    does: ["מקבלת הזמנות שולחן", "עונה על שעות, תפריט וכשרות", "רושמת בקשות מיוחדות"],
    call: [
      { from: "caller", parts: ["אפשר ", { hl: "שולחן לשישה" }, " ביום ", { hl: "חמישי בשמונה" }, "?"] },
      { from: "agent", parts: ["יש מקום בשמונה בערב. על איזה שם לרשום, ויש אלרגיות?"] },
      { from: "caller", parts: ["על שם ", { hl: "לוי" }, ", ", { hl: "בלי אגוזים" }, "."] },
      { from: "agent", parts: ["רשמתי. נתראה ביום חמישי."] },
    ],
    fields: [
      { label: "סועדים", icon: Users, value: "6", after: 0 },
      { label: "מועד", icon: Clock, value: "ה׳ · 20:00", after: 0 },
      { label: "על שם", icon: UserRound, value: "לוי", after: 2 },
      { label: "הערה", icon: StickyNote, value: "בלי אגוזים", after: 2 },
    ],
    outcome: "הזמנה נרשמה · ה׳ 20:00 · 6 סועדים",
  },
  {
    id: "clinics",
    business: "מכונים וקליניקות",
    short: "קליניקות",
    role: "מזכירת קליניקה",
    icon: CalendarCheck,
    does: ["קובעת, מזיזה ומבטלת תורים", "עונה על מחירים והכנה לטיפול", "שולחת תזכורת לפני התור"],
    call: [
      { from: "caller", parts: ["אני צריכה להזיז את ", { hl: "התור של מחר" }, "."] },
      {
        from: "agent",
        parts: ["מצאתי, מחר באחת עשרה. פנוי ביום שני באחת עשרה או ביום חמישי בארבע אחר הצהריים."],
      },
      { from: "caller", parts: [{ hl: "חמישי בארבע" }, "."] },
      { from: "agent", parts: ["סגרנו. אשלח לך תזכורת יום לפני."] },
    ],
    fields: [
      { label: "התור הקודם", icon: CalendarX2, value: "מחר · 11:00", after: 1 },
      { label: "התור החדש", icon: CalendarCheck, value: "ה׳ · 16:00", after: 2 },
      { label: "תזכורת", icon: BellRing, value: "יום לפני", after: 3 },
    ],
    outcome: "תור הוזז · היומן עודכן",
  },
]
