import { Reveal } from "@/components/motion/reveal"
import { Band, Heading, Tag } from "@/components/site/kit"
import { VoiceStage } from "@/components/site/voice-stage"

export function VoiceExamplesSection() {
  return (
    <Band id="examples" className="py-6 md:py-10">
      <Reveal className="mb-8 flex flex-col items-start justify-between gap-5 md:mb-12 md:flex-row md:items-end">
        <div>
          <Tag>דוגמאות לסוכנים</Tag>
          <Heading lead="סוכן קולי" faded="לכל סוג עסק" className="mt-5" />
        </div>
        <p className="max-w-sm text-[15px] leading-[1.75] text-ran-text-on-light-muted md:text-[17px]">
          אותה טכנולוגיה, מותאמת לשפה ולתהליך של העסק שלכם. כך נשמעת שיחה בשלושה תחומים.
        </p>
      </Reveal>

      <Reveal>
        <VoiceStage />
      </Reveal>

      <p className="mt-6 text-center text-xs text-ran-text-on-light-muted">
        דוגמאות להמחשה בלבד. שיחה מוקלטת אמיתית תתווסף בהמשך.
      </p>
    </Band>
  )
}
