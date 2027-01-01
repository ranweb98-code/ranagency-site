"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ShieldCheck } from "lucide-react"

import { SectionContainer } from "@/components/site/section-container"

const STORAGE_KEY = "napuch:notice-seen"

/* The intro curtain (z-200) sweeps for 1.95s on a first visit. Opening the
   notice underneath it would have the two animations fight for the same
   moment, so it waits that long plus a beat; a returning visitor skips the
   curtain and gets it almost at once. */
const FIRST_VISIT_DELAY_MS = 2600
const RETURN_VISIT_DELAY_MS = 900

/**
 * The bottom-of-page privacy notice.
 *
 * It says what is true rather than what banners usually say: this site sets no
 * advertising or tracking cookies and loads no analytics, so there is nothing
 * to accept or refuse and no "approve measurement" choice to offer — one would
 * contradict section 5 of the privacy policy. The only things kept in the
 * browser are technical flags (the intro-curtain marker and this notice's own
 * dismissal). If measurement is ever added, this is the component that has to
 * grow a real accept / essential-only choice, and the policy has to change with
 * it.
 */
export function PrivacyNotice() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const prefersReducedMotion = useReducedMotion()

  // Already reading the policy; covering its footer with a notice that links to
  // it would be circular.
  const onPolicyPage = pathname === "/privacy"

  useEffect(() => {
    if (onPolicyPage) return

    /* Everything touching storage or the DOM happens inside the timer callback
       rather than the effect body, so the first client render matches the
       server (nothing) and no setState runs synchronously in the effect. */
    const returning = document.documentElement.dataset.curtain === "skip"
    const timer = window.setTimeout(
      () => {
        let seen = false
        try {
          seen = localStorage.getItem(STORAGE_KEY) === "1"
        } catch {
          /* Storage blocked: show the notice every visit rather than guess. */
        }
        if (!seen) setIsOpen(true)
      },
      returning || prefersReducedMotion ? RETURN_VISIT_DELAY_MS : FIRST_VISIT_DELAY_MS
    )
    return () => window.clearTimeout(timer)
  }, [onPolicyPage, prefersReducedMotion])

  const dismiss = () => {
    setIsOpen(false)
    // The chat launcher shares this corner and waits for the notice to go.
    window.dispatchEvent(new Event("napuch:notice-dismissed"))
    try {
      localStorage.setItem(STORAGE_KEY, "1")
    } catch {
      /* Private browsing can refuse the write; the notice just returns next
         visit. Not worth surfacing. */
    }
  }

  return (
    <AnimatePresence>
      {isOpen && !onPolicyPage && (
        <motion.div
          role="region"
          aria-label="הודעה על פרטיות"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.98 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { type: "spring", stiffness: 260, damping: 26, mass: 0.9 }
          }
          className="fixed inset-x-0 bottom-0 z-[60] px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <SectionContainer className="max-w-[1140px] px-0">
            <div className="flex flex-col gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_12px_40px_-12px_rgba(11,21,51,0.35)] ring-1 ring-[rgba(11,21,51,0.1)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
              <p className="flex items-start gap-3 text-[13.5px] leading-[1.6] text-ran-text-on-light-muted">
                <ShieldCheck className="mt-0.5 size-[18px] shrink-0 text-ran-brand" aria-hidden />
                <span>
                  <strong className="font-semibold text-ran-text-on-light">האתר לא עוקב אחריך.</strong>{" "}
                  בלי עוגיות פרסום, פיקסלים או כלי מדידה.
                </span>
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/privacy"
                  className="whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold text-ran-text-on-light ring-1 ring-[rgba(11,21,51,0.14)] transition-colors hover:bg-[#f4f6fb]"
                >
                  מדיניות הפרטיות
                </Link>
                <button
                  type="button"
                  onClick={dismiss}
                  className="whitespace-nowrap rounded-full bg-ran-brand px-5 py-2 text-[13px] font-semibold text-white transition-transform active:scale-[0.97]"
                >
                  הבנתי
                </button>
              </div>
            </div>
          </SectionContainer>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
