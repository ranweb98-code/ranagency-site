import type { ElementType, ReactNode } from "react"

import { cn } from "@/lib/utils"

/* Building blocks of the second design pass: a small pill tag with a red dot,
   a heading whose second line fades out, and the white/dark panels that sit on
   the grey canvas (their look lives in globals.css: .n-panel, .n-card…). */

export function Tag({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode
  tone?: "light" | "dark" | "soft"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium leading-none",
        tone === "light" && "bg-white text-ran-text-on-light shadow-[0_6px_16px_-8px_rgba(17,17,17,0.25),inset_0_1px_0_rgba(255,255,255,1)]",
        tone === "soft" && "bg-[#f0f0f0] text-ran-text-on-light",
        tone === "dark" && "bg-white/10 text-white ring-1 ring-white/15",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-ran-brand shadow-[0_0_8px_var(--brand)]" />
      {children}
    </span>
  )
}

const SIZES = {
  display: "text-[clamp(2.6rem,1.7rem+4.2vw,5.4rem)] leading-[1.02]",
  h2: "text-[clamp(2.1rem,1.5rem+2.6vw,3.9rem)] leading-[1.06]",
  h3: "text-[clamp(1.5rem,1.2rem+1vw,2.1rem)] leading-[1.15]",
} as const

/** Lead line in solid ink, an optional second line that fades away. */
export function Heading({
  lead,
  faded,
  tone = "light",
  size = "h2",
  as: Component = "h2",
  className,
}: {
  lead: ReactNode
  faded?: ReactNode
  tone?: "light" | "dark"
  size?: keyof typeof SIZES
  as?: ElementType
  className?: string
}) {
  return (
    <Component
      className={cn(
        "font-medium tracking-[-0.03em]",
        SIZES[size],
        tone === "light" ? "text-ran-text-on-light" : "text-white",
        className,
      )}
    >
      {lead}
      {faded ? (
        <>
          <br />
          <span className={tone === "light" ? "n-fade" : "n-fade-dark"}>{faded}</span>
        </>
      ) : null}
    </Component>
  )
}

/** A page-wide band on the canvas: the gutter that makes every card float. */
export function Band({
  children,
  className,
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section id={id} className={cn("px-3 py-3 md:px-5 md:py-4", className)}>
      <div className="mx-auto w-full max-w-[1320px]">{children}</div>
    </section>
  )
}
