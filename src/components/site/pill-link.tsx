"use client"

import type { ComponentProps } from "react"
import { ArrowUpLeft } from "lucide-react"

import { cn, handleGlareMove } from "@/lib/utils"

const VARIANTS = {
  dark: "cta-glow bg-ran-brand text-white ring-1 ring-white/25 shadow-[0_10px_22px_-12px_rgba(10,10,10,0.7)] hover:bg-[#262626]",
  light:
    "bg-white text-ran-text-on-light ring-1 ring-[rgba(10,10,10,0.14)] hover:bg-[#f6f6f6]",
  brand:
    "cta-glow bg-ran-brand text-white ring-1 ring-white/25 shadow-[0_10px_22px_-12px_rgba(10,10,10,0.7)] hover:bg-[#262626]",
  ghost: "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15",
} as const

/** A pill-shaped link button. The dark and brand variants carry the site's
 *  cursor-tracking shine. */
export function PillLink({
  variant = "dark",
  arrow = false,
  className,
  children,
  ...props
}: ComponentProps<"a"> & { variant?: keyof typeof VARIANTS; arrow?: boolean }) {
  return (
    <a
      onPointerMove={variant === "dark" || variant === "brand" ? handleGlareMove : undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-[15px] font-semibold transition-[transform,background-color] duration-200 active:scale-[0.97]",
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
      {arrow ? <ArrowUpLeft className="size-4" aria-hidden /> : null}
    </a>
  )
}
