import { ClipboardList, Hammer, LifeBuoy, PhoneCall, Rocket, type LucideIcon } from "lucide-react"

export interface ProcessStep {
  icon: LucideIcon
  title: string
  description: string
}

export const PROCESS_STEPS: ProcessStep[] = [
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
