import { CalendarCheck, Phone, Sparkles } from "lucide-react"

import { FallingTiles } from "@/components/site/falling-tiles"
import { Heading, Tag } from "@/components/site/kit"
import { PillLink } from "@/components/site/pill-link"

/** The glossy object behind the headline: pure CSS (see `.scene` in globals.css). */
function HeroScene() {
  return (
    <div className="scene" aria-hidden>
      <span className="scene-steel" />
      <span className="scene-orb scene-orb-a" />
      <span className="scene-orb scene-orb-b" />
      <span className="scene-ring" />
      <span className="scene-sheen" />
    </div>
  )
}

/** The red pill inside the headline, with two little app tiles tilted in it. */
function HeadlinePill() {
  return (
    <span
      aria-hidden
      data-fall-origin
      className="mx-[0.14em] inline-flex h-[0.84em] w-[1.9em] -translate-y-[0.03em] items-center justify-center gap-[0.07em] rounded-full bg-gradient-to-b from-ran-brand-hi via-ran-brand to-ran-brand-lo align-middle shadow-[0_0.3em_0.6em_-0.25em_rgba(185,42,10,0.75),inset_0_0.04em_0_rgba(255,255,255,0.45)]"
    >
      <span className="flex size-[0.5em] -rotate-12 items-center justify-center rounded-[0.15em] bg-white shadow-[0_0.1em_0.2em_rgba(0,0,0,0.18)]">
        <Phone className="size-[0.27em] text-ran-brand" strokeWidth={2.6} />
      </span>
      <span className="flex size-[0.5em] rotate-[10deg] items-center justify-center rounded-[0.15em] bg-white shadow-[0_0.1em_0.2em_rgba(0,0,0,0.18)]">
        <CalendarCheck className="size-[0.27em] text-ran-brand" strokeWidth={2.6} />
      </span>
    </span>
  )
}

export function HeroSection() {
  return (
    <section className="px-3 pt-3 md:px-4 md:pt-4">
      <div className="n-panel relative flex min-h-[calc(100svh-1.5rem)] flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-32 text-center md:min-h-[min(calc(100svh-2rem),900px)] md:pt-36">
        <HeroScene />

        <div className="relative z-10 flex flex-col items-center">
          <p className="hero-rise [--d:0.05s]">
            <Tag className="gap-2">
              <Sparkles className="size-3.5 text-ran-brand" aria-hidden />
              הסוכן הקולי של נפוץ&apos;
            </Tag>
          </p>

          {/* No entrance of its own: this headline is the page's largest paint,
              and the intro curtain sweeping away is already its reveal. */}
          <Heading
            as="h1"
            size="display"
            lead={
              <>
                אף לקוח לא הולך לאיבוד
                <br />
                בטלפון
                <HeadlinePill />
              </>
            }
            className="mt-6 max-w-4xl"
          />

          <p
            className="hero-rise [--d:0.3s] mt-6 max-w-xl text-[15px] leading-[1.7] text-ran-text-on-light-muted md:text-[17px]"
          >
            סוכן קולי עונה במקומכם לכל שיחה, לכל סוג עסק, מסווג כל ליד כחם או קר, וקובע תורים
            אוטומטית. הכל זורם לדשבורד CRM אחד.
          </p>

          <div className="hero-rise [--d:0.4s] mt-9 flex flex-wrap items-center justify-center gap-3">
            <PillLink href="#contact" variant="dark">
              קבעו ייעוץ חינם
            </PillLink>
            <PillLink href="#hear" variant="light">
              הכירו את הסוכנים
            </PillLink>
          </div>

          <p className="hero-rise [--d:0.5s] mt-6 text-sm text-ran-text-on-light-muted">
            מענה תוך שניות, 24/7, גם בשבת וגם באמצע הלילה
          </p>
        </div>

        {/* Tiles spill out of the headline pill and land on the floor or the notch. */}
        <FallingTiles />

        {/* The notch: a tab in the canvas colour that bites into the card. */}
        <a
          href="#hear"
          data-fall-solid
          className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-t-[1.6rem] bg-ran-canvas px-7 pb-3 pt-3.5 text-[13px] font-medium text-ran-text-on-light-muted transition-colors hover:text-ran-text-on-light"
        >
          גללו להמשך
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-ran-brand" />
        </a>
      </div>
    </section>
  )
}
