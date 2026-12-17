"use client"

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react"

import { Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"

/* One carousel for every "pile of similar cards" on the phone.
 *
 * Below `md` the children become a swipeable scroll-snap row: the centred card
 * is full size, its neighbours shrink and dim in step with the finger (a CSS
 * variable `--p` per slide, written on scroll, so nothing re-renders while you
 * drag), the row advances on its own while it is on screen, and a row of
 * pills below shows which card you are on and how long until the next one.
 * From `md` up it renders nothing special: `className` is the desktop layout
 * (a grid, usually) and the cards sit in it as before.
 *
 * Slides get `group/slide` and `data-active`, so a card can stage its own
 * entrance with `group-data-[active=true]/slide:` utilities (the chat
 * bubbles in the voice examples do).
 *
 * The page is RTL, which Embla needs to be told about but a native scroller
 * does not: `scrollTo` with a relative delta works the same in both
 * directions, so the centring maths below never looks at `scrollLeft`'s sign.
 */

interface SnapCarouselProps {
  children: ReactNode
  /** Accessible name of the carousel. */
  label: string
  /** Desktop layout of the track, e.g. "md:grid md:grid-cols-3 md:gap-4". */
  className?: string
  /** Extra classes on every slide wrapper (desktop sizing, `md:h-full`). */
  itemClassName?: string
  /** Phone slide width as a CSS length. Default 80vw. */
  slideWidth?: string
  /** Auto-advance interval on the phone. 0 turns it off. */
  autoplayMs?: number
  /** Colour of the pills: on a white card ("dark") or on a dark one ("light"). */
  dots?: "dark" | "light"
  /** Extra classes on the outer wrapper. */
  rootClassName?: string
  /** Side gutter of the surrounding band, to bleed the track to the screen edge. */
  bleed?: string
}

export function SnapCarousel({
  children,
  label,
  className,
  itemClassName,
  slideWidth = "80vw",
  autoplayMs = 5000,
  dots = "dark",
  rootClassName,
  bleed = "max-md:-mx-3",
}: SnapCarouselProps) {
  const items = Children.toArray(children)
  const count = items.length
  const trackRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const inViewRef = useRef(false)
  const lastTouchRef = useRef(0)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  const slides = useCallback(() => {
    const track = trackRef.current
    return track ? (Array.from(track.children) as HTMLElement[]) : []
  }, [])

  // Which slide is nearest the middle, and how "centred" each one is (0 to 1).
  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track || window.matchMedia("(min-width: 768px)").matches) return
    const box = track.getBoundingClientRect()
    const mid = box.left + box.width / 2
    let best = 0
    let bestDistance = Infinity
    slides().forEach((slide, index) => {
      const rect = slide.getBoundingClientRect()
      const distance = Math.abs(rect.left + rect.width / 2 - mid)
      const closeness = Math.max(0, 1 - distance / Math.max(rect.width, 1))
      slide.style.setProperty("--p", closeness.toFixed(3))
      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    })
    if (best !== activeRef.current) {
      activeRef.current = best
      setActive(best)
    }
  }, [slides])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    track.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    onScroll()
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [measure])

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current
      const slide = slides()[index]
      if (!track || !slide) return
      const box = track.getBoundingClientRect()
      const rect = slide.getBoundingClientRect()
      const delta = rect.left + rect.width / 2 - (box.left + box.width / 2)
      track.scrollTo({ left: track.scrollLeft + delta, behavior: "smooth" })
    },
    [slides],
  )

  // Autoplay: only on the phone, only while on screen, and never right after
  // the visitor has touched the row (a swipe buys a full quiet interval).
  useEffect(() => {
    const track = trackRef.current
    if (!track || !autoplayMs || reduced || count < 2) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
      },
      { threshold: 0.5 },
    )
    observer.observe(track)
    const touched = () => {
      lastTouchRef.current = Date.now()
    }
    track.addEventListener("touchstart", touched, { passive: true })
    track.addEventListener("pointerdown", touched, { passive: true })
    track.addEventListener("wheel", touched, { passive: true })
    const id = window.setInterval(() => {
      if (!inViewRef.current || window.matchMedia("(min-width: 768px)").matches) return
      if (Date.now() - lastTouchRef.current < autoplayMs * 1.4) return
      goTo((activeRef.current + 1) % count)
    }, autoplayMs)
    return () => {
      window.clearInterval(id)
      observer.disconnect()
      track.removeEventListener("touchstart", touched)
      track.removeEventListener("pointerdown", touched)
      track.removeEventListener("wheel", touched)
    }
  }, [autoplayMs, reduced, count, goTo])

  const showTimer = autoplayMs > 0 && !reduced && count > 1

  return (
    <Reveal className={cn("min-w-0", rootClassName)}>
      <ul
        ref={trackRef}
        aria-roledescription="carousel"
        aria-label={label}
        style={{ "--slide": slideWidth } as React.CSSProperties}
        className={cn(
          // phone: a snapping row that bleeds to the screen edges. The vertical
          // padding is for the card shadows (the dark ones reach ~60px below),
          // which overflow-x would otherwise clip into a hard line.
          "max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-3 max-md:overflow-x-auto max-md:overscroll-x-contain max-md:px-[calc((100vw-var(--slide))/2)] max-md:pb-16 max-md:pt-3 max-md:-mb-12 max-md:-mt-3 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden",
          bleed,
          className,
        )}
      >
        {items.map((child, index) => (
          <li
            key={index}
            data-active={index === active}
            aria-roledescription="slide"
            aria-label={`${index + 1} מתוך ${count}`}
            style={{ "--p": index === 0 ? 1 : 0 } as React.CSSProperties}
            className={cn(
              "group/slide max-md:w-[var(--slide)] max-md:shrink-0 max-md:snap-center max-md:[opacity:calc(0.5+0.5*var(--p,1))] max-md:[scale:calc(0.9+0.1*var(--p,1))]",
              itemClassName,
            )}
          >
            {child}
          </li>
        ))}
      </ul>

      {count > 1 && (
        <div
          className={cn("mt-1 flex items-center justify-center gap-1.5 md:hidden",)}
          role="group"
          aria-label={`${label}: ניווט`}
        >
          {items.map((_, index) => {
            const on = index === active
            return (
              <button
                key={index}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`עבור לכרטיס ${index + 1}`}
                aria-current={on}
                className={cn(
                  "relative h-1.5 overflow-hidden rounded-full transition-[width,background-color] duration-300",
                  on ? "w-9" : "w-1.5",
                  dots === "dark" ? "bg-black/15" : "bg-white/25",
                )}
              >
                {on && (
                  <span
                    key={active}
                    className={cn(
                      "absolute inset-0 origin-right rounded-full",
                      dots === "dark" ? "bg-ran-text-on-light" : "bg-white",
                      showTimer && "snap-dot-fill",
                    )}
                    style={showTimer ? { animationDuration: `${autoplayMs}ms` } : undefined}
                  />
                )}
              </button>
            )
          })}
        </div>
      )}
    </Reveal>
  )
}
