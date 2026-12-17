import { Quote } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SnapCarousel } from "@/components/motion/snap-carousel"
import { DottedGlobe } from "@/components/site/dotted-globe"
import { Band, Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"

export function AboutSection() {
  return (
    <Band id="about" className="pt-10 md:pt-16">
      <Reveal className="mb-8 md:mb-12">
        <Tag>למה נפוץ&apos;</Tag>
        <Heading lead="סוכן שנשמע אנושי," faded="בנוי לעסק שלכם" className="mt-5" />
      </Reveal>

      <div className="grid gap-3 md:gap-4 lg:grid-cols-[1.12fr_1fr]">
        {/* Globe: always on */}
        <Reveal className="h-full">
          <div className="n-card-dark relative flex min-h-[460px] h-full flex-col items-center overflow-hidden px-6 pt-8 text-center md:min-h-[540px] md:rounded-[2.2rem]">
            <DottedGlobe className="absolute inset-0 size-full" />
            <Tag tone="dark" className="relative">
              זמינים עכשיו
            </Tag>
            <p className="relative mt-6 max-w-md text-[clamp(1.6rem,1.2rem+1.6vw,2.4rem)] font-medium leading-[1.15] tracking-[-0.02em]">
              הטלפון נענה
              <br />
              <span className="text-ran-brand">בכל שעה, בכל יום בשנה</span>
            </p>
            <PillLink href="#contact" variant="ghost" className="relative mt-7 py-3">
              קבעו ייעוץ חינם
            </PillLink>
          </div>
        </Reveal>

        {/* phone: the two small cards swipe side by side; wider: they stack */}
        <SnapCarousel
          label="עוד על נפוץ׳"
          rootClassName="md:h-full"
          className="md:grid md:h-full md:gap-4"
          itemClassName="flex"
          slideWidth="86vw"
          autoplayMs={6500}
        >
          {/* Setup time as a big faded number */}
          <div className="n-card relative flex min-h-[230px] w-full flex-col justify-between overflow-hidden p-7 md:p-8">
            <p className="max-w-[18rem] text-[15px] leading-[1.7] text-ran-text-on-light md:text-[17px]">
              סוכן קולי באוויר תוך 3 עד 7 ימי עבודה. חיבור לדשבורד CRM וליומן לוקח 2 עד 3 שבועות.
            </p>
            <div className="flex items-end justify-between gap-4">
              <span className="text-[13px] font-medium text-ran-text-on-light-muted">
                מההתחלה ועד הקו הראשון
              </span>
              <span
                dir="ltr"
                className="text-[clamp(4.5rem,3rem+6vw,8rem)] font-semibold leading-[0.82] tracking-[-0.05em] text-black/[0.08]"
              >
                3–7
              </span>
            </div>
          </div>

          {/* The first line the agent says */}
          <div className="n-card flex min-h-[230px] w-full items-stretch gap-5 overflow-hidden p-4 md:gap-7 md:p-5">
            <div className="relative w-[34%] max-w-[170px] shrink-0 overflow-hidden rounded-[1.4rem] bg-gradient-to-b from-ran-brand-hi via-ran-brand to-ran-brand-lo shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative cut-out */}
              <img
                src="/images/agents/dental-cutout.webp"
                alt=""
                className="absolute left-1/2 top-3 h-[172%] w-auto max-w-none -translate-x-1/2 select-none"
                loading="lazy"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between py-2 pe-2">
              <Quote className="size-9 rotate-180 fill-black/[0.07] text-black/[0.07]" aria-hidden />
              <p className="text-[17px] font-medium leading-[1.5] tracking-[-0.01em] text-ran-text-on-light md:text-[20px]">
                &quot;היי, מה נשמע? מרפאת שיניים. צריך עזרה במשהו?&quot;
              </p>
              <p className="text-[13px] text-ran-text-on-light-muted">
                <span className="font-semibold text-ran-text-on-light">הסוכנת של מרפאת שיניים</span>
                <span className="mx-1.5 text-black/20">·</span>
                כך נפתחת כל שיחה
              </p>
            </div>
          </div>
        </SnapCarousel>
      </div>
    </Band>
  )
}
