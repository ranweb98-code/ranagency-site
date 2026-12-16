"use client"

import type { ComponentProps } from "react"
import { ArrowUpLeft } from "lucide-react"

import { cn, handleGlareMove } from "@/lib/utils"

const VARIANTS = {
  dark: "cta-glow bg-[#111] text-white shadow-[0_14px_26px_-14px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-[#1c1c1c]",
  light:
    "bg-white text-ran-text-on-light shadow-[0_10px_22px_-14px_rgba(17,17,17,0.35),inset_0_1px_0_#fff] hover:bg-[#fafafa]",
  brand:
    "cta-glow bg-gradient-to-b from-ran-brand-hi to-ran-brand text-white shadow-[0_16px_30px_-14px_rgba(242,73,28,0.8),inset_0_1px_0_rgba(255,255,255,0.35)]",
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
        "inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-[14px] font-semibold transition-[transform,background-color] duration-200 active:scale-[0.97]",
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
