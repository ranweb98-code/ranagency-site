"use client"

import { AnimatePresence, motion } from "motion/react"
import { Plus } from "lucide-react"
import { useState } from "react"

import { Reveal } from "@/components/motion/reveal"
import { ConsultationCard } from "@/components/site/consultation-card"
import { Band, Heading, Tag } from "@/components/site/kit"

interface FaqItem {
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "כמה זמן לוקח להקים את הסוכן?",
    answer: "הקמת הסוכן הקולי לוקחת 3-7 ימי עבודה. הקמה עם חיבור לדשבורד CRM ויומן יכולה לקחת 2-3 שבועות.",
  },
  {
    question: "איך הלידים מהשיחות מגיעים למקום אחד?",
    answer:
      "כל שיחת טלפון נכנסת אוטומטית לאותו דשבורד CRM, עם סטטוס חם/קר וסיכום שיחה, כך שאתם לא צריכים לעבור בין אפליקציות.",
  },
  {
    question: "האם אני צריך ידע טכני?",
    answer: "ממש לא! אנחנו מקימים הכל ומדריכים אתכם איך להשתמש בדשבורד. אם יש לכם שאלות — אנחנו כאן.",
  },
  {
    question: "האם הסוכן מבין עברית?",
    answer: "בהחלט! הסוכן שלנו משתמש בטכנולוגיית AI מתקדמת שמבינה עברית טבעית בצורה מצוינת בשיחות טלפון.",
  },
  {
    question: "מה קורה אם הסוכן לא יודע לענות?",
    answer:
      "הסוכן מסמן את השיחה ומעביר אותה אליכם ידנית, או מבקש מהלקוח להשאיר פרטים ואתם תחזרו אליו — שום ליד לא נופל בין הכיסאות.",
  },
  {
    question: "האם אפשר לעדכן את הסוכן אחרי ההקמה?",
    answer:
      "בטח! זה תלוי כמה זמן עבר מאז ההקמה — עדכונים בסמוך להשקה כלולים, ולפעמים בהמשך הדרך זה כרוך בתשלום נוסף. אפשר גם ללמוד לעשות חלק מהעדכונים בעצמכם בהדרכה שאנחנו נותנים.",
  },
  {
    question: "האם זה עובד גם בשבת ובחג?",
    answer: "כן! הסוכן עובד 24/7, 365 ימים בשנה — גם בשבת, גם בחג, גם באמצע הלילה.",
  },
  {
    question: "כמה זה עולה?",
    answer:
      "כל פרויקט הוא שונה. אנחנו מתאימים את הפתרון לצרכים שלך ונותנים הצעת מחיר מסודרת בייעוץ החינם.",
  },
  {
    question: "האם יש התחייבות חודשית?",
    answer:
      "תלוי בחבילה. חלק מהשירותים הם בתשלום חד-פעמי, ואחרים כוללים מנוי חודשי לתחזוקה ושירות.",
  },
]

const PHONE_FAQ_COUNT = 5

export function CtaFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  // Phone: the first five questions, the rest behind a button, so the page
  // does not end in a nine-row list. On wider screens every question shows.
  const [showAll, setShowAll] = useState(false)

  return (
    <Band id="faq" className="py-6 md:py-10">
      <div className="grid items-stretch gap-3 md:gap-4 lg:grid-cols-[1.05fr_1fr]">
        {/* CTA card */}
        <Reveal className="h-full">
          <ConsultationCard />
        </Reveal>

        {/* FAQ accordion */}
        <Reveal delay={0.08} className="h-full">
          <div className="n-panel flex h-full flex-col p-5 md:p-8">
            <Tag tone="soft" className="self-start">שאלות נפוצות</Tag>
            <Heading lead="עוד לא בטוח?" faded="נענה לך" size="h3" className="mt-4" />
            <div className="mt-6 flex flex-col gap-2">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openIndex === index
                return (
                  <div
                    key={item.question}
                    className={`rounded-[1.25rem] px-4 py-3.5 transition-colors duration-200 md:px-5 ${
                      isOpen ? "bg-[#f1f1f1]" : "bg-[#f7f7f7] hover:bg-[#f1f1f1]"
                    } ${!showAll && index >= PHONE_FAQ_COUNT ? "max-md:hidden" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 text-right"
                    >
                      <span className="text-[15px] font-medium text-ran-text-on-light">{item.question}</span>
                      <span
                        aria-hidden
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                          isOpen ? "rotate-45 bg-ran-brand text-white" : "bg-white text-ran-text-on-light shadow-[0_2px_6px_rgba(17,17,17,0.12)]"
                        }`}
                      >
                        <Plus className="size-4" strokeWidth={2.4} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-1 pt-3 text-[14.5px] leading-[1.75] text-ran-text-on-light-muted">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
              {!showAll && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#111] px-5 py-3 text-[13.5px] font-semibold text-white md:hidden"
                >
                  עוד {FAQ_ITEMS.length - PHONE_FAQ_COUNT} שאלות
                  <Plus className="size-4" strokeWidth={2.4} aria-hidden />
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </Band>
  )
}
