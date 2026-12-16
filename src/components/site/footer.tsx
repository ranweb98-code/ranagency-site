import Link from "next/link"

import { Logo } from "@/components/site/logo"

// Rooted at "/" rather than a bare "#…": the footer also renders on
// standalone pages like /privacy, where a bare hash just jumps around the
// current (wrong) page instead of going back to the homepage section.
const PAGE_LINKS = [
  { href: "/#agents", label: "הסוכנים" },
  { href: "/#dashboard", label: "הדשבורד" },
  { href: "/#process", label: "תהליך העבודה" },
  { href: "/#testimonials", label: "לקוחות" },
  { href: "/#faq", label: "שאלות נפוצות" },
]

const CONTACT_LINKS = [
  { href: "tel:0503610061", label: "050-361-0061" },
  { href: "mailto:hello@napuch.co.il", label: "hello@napuch.co.il" },
]

export function Footer() {
  return (
    <footer className="px-3 pb-3 pt-6 md:px-5 md:pb-5">
      <div className="n-panel-dark relative mx-auto w-full max-w-[1320px] overflow-hidden px-6 pt-12 md:px-14 md:pt-16">
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-40 start-1/2 size-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(242,73,28,0.28),transparent)]"
        />

        <div className="relative flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-sm space-y-4">
            <Logo height={28} onDark />
            <p className="text-[15px] leading-[1.7] text-white/55">
              הסוכנים של נפוץ&apos;: סוכן AI קולי שעונה לשיחות, מסווג לידים וקובע תורים במקומכם
            </p>
          </div>

          <div className="flex flex-wrap gap-14">
            <div className="space-y-3.5">
              <p className="text-[13px] font-semibold text-white/40">עמודים</p>
              <ul className="space-y-2.5 text-[15px] text-white/75">
                {PAGE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-ran-brand-hi">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3.5">
              <p className="text-[13px] font-semibold text-white/40">יצירת קשר</p>
              <ul className="space-y-2.5 text-[15px] text-white/75">
                {CONTACT_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} dir="ltr" className="transition-colors hover:text-ran-brand-hi">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* the wordmark, huge and quiet, bleeding off the bottom edge */}
        <div aria-hidden className="relative mt-14 flex justify-center md:mt-16">
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative oversized wordmark */}
          <img
            src="/images/napuch-wordmark.png"
            alt=""
            className="-mb-[7%] w-[min(760px,92%)] select-none opacity-[0.09] [filter:invert(1)]"
          />
        </div>

        <div className="relative -mx-6 flex flex-col-reverse gap-4 border-t border-white/10 bg-black/25 px-6 py-5 text-xs text-white/45 md:-mx-14 md:flex-row md:items-center md:justify-between md:px-14">
          <div className="space-y-1">
            <p>© 2026 נפוץ&apos;. כל הזכויות שמורות.</p>
            <p>רן יוסף חיים אלגבסי · עוסק פטור 217369388</p>
          </div>
          <div className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-white">
              מדיניות פרטיות
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              תנאי שימוש
            </Link>
            <Link href="/accessibility" className="transition-colors hover:text-white">
              הצהרת נגישות
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
