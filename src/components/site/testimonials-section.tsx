import { Quote } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Heading, Tag } from "@/components/site/kit"

interface Testimonial {
  quote: string
  name: string
  role: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "הבוט לקח על עצמו את המענה לשאלות החוזרות, ופינה לנו זמן לעבוד במקום להקליד אותן תשובות שוב ושוב.",
    name: "דני כהן",
    role: "בעלי מסעדת השף",
  },
  {
    quote:
      "סוף סוף אני יכול להתמקד בלקוחות שנמצאים אצלי בקליניקה בלי לדאוג מהודעות שלא נענו. הבוט עושה את העבודה מצוין!",
    name: "שרה לוי",
    role: "קוסמטיקאית",
  },
  {
    quote:
      "הסוכן הקולי עונה ללקוחות תוך שניות במקום שעות, והפניות שמגיעות אלינו כבר מסודרות עם כל הפרטים. ממליץ בחום!",
    name: "קובה אליהו",
    role: "בעלי חנות אונליין",
  },
  {
    quote: "השירות מקצועי, היחס אישי, והתוצאה מדהימה. קיבלנו בדיוק מה שרצינו ובזמן שיא.",
    name: "רחל מזרחי",
    role: "מנכ״לית חברת ייעוץ",
  },
]

const TILE_STYLES = [
  "n-card",
  "n-card-dark",
  "n-card bg-gradient-to-b from-ran-brand-hi to-ran-brand-lo",
  "n-card",
]

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="px-3 py-6 md:px-5 md:py-10">
      <div className="mx-auto w-full max-w-[1320px]">
        <Reveal className="mb-6 md:mb-10">
          <Tag>לקוחות מספרים</Tag>
          <Heading lead="מה שהלקוחות" faded="שלנו אומרים" className="mt-5" />
        </Reveal>

        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {TESTIMONIALS.map((testimonial, index) => {
            const tone = TILE_STYLES[index % TILE_STYLES.length]
            const onColor = index === 1 || index === 2
            return (
              <li key={testimonial.name} className="flex">
                <figure className={`${tone} flex min-h-[240px] w-full md:min-h-[320px] flex-col justify-between p-6 md:p-7`}>
                  <Quote
                    className={`size-9 rotate-180 ${onColor ? "fill-white/25 text-white/25" : "fill-ran-brand/20 text-ran-brand/20"}`}
                    aria-hidden
                  />
                  <blockquote
                    className={`mt-6 text-[15.5px] leading-[1.75] ${onColor ? "text-white/90" : "text-ran-text-on-light"}`}
                  >
                    {testimonial.quote}
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-3">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        onColor ? "bg-white/15 text-white" : "bg-gradient-to-b from-[#2a2a2a] to-[#0e0e0e] text-white"
                      }`}
                    >
                      {testimonial.name.charAt(0)}
                    </span>
                    <span>
                      <p className={`text-sm font-semibold ${onColor ? "text-white" : "text-ran-text-on-light"}`}>
                        {testimonial.name}
                      </p>
                      <p className={`text-xs ${onColor ? "text-white/65" : "text-ran-text-on-light-muted"}`}>
                        {testimonial.role}
                      </p>
                    </span>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
