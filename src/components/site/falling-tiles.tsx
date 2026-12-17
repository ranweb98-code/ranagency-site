"use client"

import { useEffect, useRef } from "react"
import { CalendarCheck, Clock, Headphones, Mic, Phone, UserCheck, type LucideIcon } from "lucide-react"

/* App tiles that spill out of the red pill in the hero headline, fall, bounce
   and settle on the floor of the card (or on the notch tab). A small hand-made
   physics loop: circles standing in for the rounded squares, gravity, bounces,
   rolling friction and a soft push from the pointer. The loop sleeps once
   everything is at rest or the hero is off screen. Elements opt in with
   `data-fall-origin` (where tiles come out of) and `data-fall-solid` (a
   platform they can land on). Click the pill to drop them again. */

interface TileDef {
  icon: LucideIcon
  dark?: boolean
}

const TILES: TileDef[] = [
  { icon: Headphones },
  { icon: Clock, dark: true },
  { icon: UserCheck },
  { icon: Mic },
  { icon: CalendarCheck, dark: true },
  { icon: Phone },
]

interface Body {
  x: number
  y: number
  vx: number
  vy: number
  a: number
  w: number
  born: number
  live: boolean
  size: number
  r: number
}

interface Rect {
  x0: number
  y0: number
  x1: number
  y1: number
}

const GRAVITY = 1900
const FIRST_DROP_MS = 2000
const DROP_GAP_MS = 420
const FLOOR_GAP = 6

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo)

export function FallingTiles() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    const panel = layer?.parentElement
    if (!layer || !panel) return

    const origin = panel.querySelector<HTMLElement>("[data-fall-origin]")
    const solidEls = Array.from(panel.querySelectorAll<HTMLElement>("[data-fall-solid]"))
    const nodes = Array.from(layer.children) as HTMLElement[]
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const bodies: Body[] = nodes.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      a: 0,
      w: 0,
      born: 0,
      live: false,
      size: 0,
      r: 0,
    }))

    let W = 0
    let H = 0
    let size = 44
    let spawnX = 0
    let spawnY = 0
    let solids: Rect[] = []
    let raf = 0
    let last = 0
    let awake = false
    let visible = true
    let calm = 0
    let pending = 0
    const timers: number[] = []
    const pointer = { x: -999, y: -999 }

    const measure = () => {
      const c = layer.getBoundingClientRect()
      W = c.width
      H = c.height
      if (origin) {
        const o = origin.getBoundingClientRect()
        spawnX = o.left - c.left + o.width / 2
        spawnY = o.top - c.top + o.height / 2
        size = clamp(o.height * 0.85, 38, 56)
      }
      solids = solidEls.map((el) => {
        const r = el.getBoundingClientRect()
        return { x0: r.left - c.left, y0: r.top - c.top, x1: r.right - c.left, y1: r.bottom - c.top }
      })
    }

    const draw = (now: number) => {
      bodies.forEach((b, i) => {
        if (!b.live) return
        const node = nodes[i]
        const t = reduced ? 1 : Math.min(1, (now - b.born) / 240)
        const grow = 1 - (1 - t) * (1 - t)
        node.style.opacity = String(Math.min(1, t * 3))
        node.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) rotate(${b.a}rad) scale(${0.4 + 0.6 * grow})`
      })
    }

    const step = (dt: number) => {
      for (const b of bodies) {
        if (!b.live) continue
        b.vy += GRAVITY * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.a += b.w * dt
        b.w *= 1 - 0.25 * dt
        let ground = false

        const floor = H - FLOOR_GAP - b.r
        if (b.y > floor) {
          b.y = floor
          b.vy = b.vy > 110 ? -b.vy * 0.42 : 0
          ground = true
        }
        if (b.x < b.r) {
          b.x = b.r
          b.vx = Math.abs(b.vx) * 0.5
        } else if (b.x > W - b.r) {
          b.x = W - b.r
          b.vx = -Math.abs(b.vx) * 0.5
        }

        for (const s of solids) {
          const cx = clamp(b.x, s.x0, s.x1)
          const cy = clamp(b.y, s.y0, s.y1)
          let dx = b.x - cx
          let dy = b.y - cy
          let d = Math.hypot(dx, dy)
          if (d >= b.r) continue
          if (d === 0) {
            dx = 0
            dy = -1
            d = 1
          }
          const nx = dx / d
          const ny = dy / d
          b.x += nx * (b.r - d)
          b.y += ny * (b.r - d)
          const vn = b.vx * nx + b.vy * ny
          if (vn < 0) {
            const e = -vn > 110 ? 0.4 : 0
            b.vx -= (1 + e) * vn * nx
            b.vy -= (1 + e) * vn * ny
          }
          if (ny < -0.5) ground = true
        }

        if (ground) {
          b.vx /= 1 + 3.5 * dt
          b.w += (b.vx / b.r - b.w) * Math.min(1, 9 * dt)
        }
      }

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const p = bodies[i]
          if (!p.live) continue
          for (let j = i + 1; j < bodies.length; j++) {
            const q = bodies[j]
            if (!q.live) continue
            let dx = q.x - p.x
            let dy = q.y - p.y
            let d = Math.hypot(dx, dy)
            const min = p.r + q.r
            if (d >= min) continue
            if (d === 0) {
              dx = 1
              dy = 0
              d = 1
            }
            const nx = dx / d
            const ny = dy / d
            const push = (min - d) / 2
            p.x -= nx * push
            p.y -= ny * push
            q.x += nx * push
            q.y += ny * push
            const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny
            if (vn < 0) {
              const j2 = (-(1 + 0.4) * vn) / 2
              p.vx -= j2 * nx
              p.vy -= j2 * ny
              q.vx += j2 * nx
              q.vy += j2 * ny
            }
          }
        }
      }
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      step(dt / 2)
      step(dt / 2)
      draw(now)

      let motion = 0
      for (const b of bodies) {
        if (b.live) motion = Math.max(motion, Math.hypot(b.vx, b.vy), Math.abs(b.w) * b.r)
      }
      calm = motion < 14 && pending === 0 ? calm + dt : 0
      if (calm > 0.7 || !visible) {
        awake = false
        return
      }
      raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (awake || !visible || reduced) return
      awake = true
      calm = 0
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const spawn = (i: number) => {
      pending -= 1
      measure()
      const b = bodies[i]
      const dir = i % 2 === 0 ? 1 : -1
      b.size = size
      b.r = size * 0.54
      b.live = true
      b.born = performance.now()
      b.x = spawnX + rand(-14, 14)
      b.y = spawnY
      b.vx = dir * rand(60, 230)
      b.vy = -rand(200, 420)
      b.a = rand(-0.6, 0.6)
      b.w = dir * rand(2, 7)
      nodes[i].style.width = `${size}px`
      nodes[i].style.height = `${size}px`
      origin?.animate(
        [{ scale: "1 1" }, { scale: "1.08 0.9" }, { scale: "1 1" }],
        { duration: 320, easing: "ease-out" },
      )
      wake()
    }

    const run = () => {
      timers.forEach((t) => window.clearTimeout(t))
      timers.length = 0
      bodies.forEach((b, i) => {
        b.live = false
        nodes[i].style.opacity = "0"
      })
      pending = bodies.length
      bodies.forEach((_, i) => {
        timers.push(window.setTimeout(() => spawn(i), FIRST_DROP_MS + i * DROP_GAP_MS))
      })
    }

    const settleStatically = () => {
      measure()
      bodies.forEach((b, i) => {
        b.size = size
        b.r = size * 0.54
        b.live = true
        b.born = 0
        b.x = W / 2 + (i - (bodies.length - 1) / 2) * size * 1.25
        b.y = H - FLOOR_GAP - b.r
        b.a = (((i * 37) % 50) - 25) * (Math.PI / 180)
        nodes[i].style.width = `${size}px`
        nodes[i].style.height = `${size}px`
      })
      draw(1000)
    }

    const onPointerMove = (e: PointerEvent) => {
      const c = layer.getBoundingClientRect()
      const px = e.clientX - c.left
      const py = e.clientY - c.top
      const pvx = px - pointer.x
      pointer.x = px
      pointer.y = py
      let hit = false
      for (const b of bodies) {
        if (!b.live) continue
        const dx = b.x - px
        const dy = b.y - py
        const d = Math.hypot(dx, dy) || 1
        const reach = b.r + 80
        if (d > reach) continue
        const f = 1 - d / reach
        b.vx += (dx / d) * 520 * f + clamp(pvx, -40, 40) * 6 * f
        b.vy += (dy / d) * 520 * f - 90 * f
        b.w += (dx / d) * 6 * f
        hit = true
      }
      if (hit) wake()
    }

    const onResize = () => {
      if (reduced) {
        settleStatically()
        return
      }
      measure()
      for (const b of bodies) {
        if (!b.live) continue
        b.x = clamp(b.x, b.r, Math.max(b.r, W - b.r))
        b.y = Math.min(b.y, H - FLOOR_GAP - b.r)
      }
      wake()
    }

    const ro = new ResizeObserver(onResize)
    ro.observe(layer)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    io.observe(layer)

    if (reduced) {
      settleStatically()
    } else {
      run()
      panel.addEventListener("pointermove", onPointerMove)
      origin?.addEventListener("click", run)
      if (origin) origin.style.cursor = "pointer"
    }

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach((t) => window.clearTimeout(t))
      ro.disconnect()
      io.disconnect()
      panel.removeEventListener("pointermove", onPointerMove)
      origin?.removeEventListener("click", run)
    }
  }, [])

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none absolute inset-0 z-[15] overflow-hidden">
      {TILES.map(({ icon: Icon, dark }, i) => (
        <span
          key={i}
          style={{ opacity: 0 }}
          className={
            dark
              ? "absolute left-0 top-0 flex items-center justify-center rounded-[28%] bg-gradient-to-b from-[#2c2c2c] to-[#0d0d0d] shadow-[0_12px_24px_-8px_rgba(0,0,0,0.55),0_2px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.18)] will-change-transform"
              : "absolute left-0 top-0 flex items-center justify-center rounded-[28%] bg-white shadow-[0_12px_24px_-8px_rgba(17,17,17,0.4),0_2px_4px_rgba(17,17,17,0.1)] will-change-transform"
          }
        >
          <Icon
            className={dark ? "size-[48%] text-white" : "size-[48%] text-ran-brand"}
            strokeWidth={2.3}
          />
        </span>
      ))}
    </div>
  )
}
