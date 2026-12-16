"use client"

import { useEffect, useRef } from "react"

/* A dotted globe on a canvas. The land mask is a 144 x 72 bitmap (2.5 degree
   cells) rasterised from Natural Earth's 110m land polygons (public domain,
   via the `world-atlas` package) and packed into base64. It swings gently
   around Israel, which carries a pulsing red marker. */
const COLS = 144
const ROWS = 72
const LAND_B64 =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/5///gAAAAAAAAAAAAAAAAEz/P//8ABwAAAADAAAAAAAABKZAP//8AAAAA4AH4AAAAAAADwDQAP/8AAAAGAH/4AIAAgEABfG/gH//////mHf//9/gA/////////////gH6FAAAAAAAD///////////+ALAAAAAAAAAAP////UcHwCAD3/////////+A////8BgDgAAPn////////74AeB//+B6AAAAPn///////4CAAIAf//h+AAACFP///////gOAAAAP//7/gAANH////////wMAAAAH////wAAD/////////wAAAAAD///04AAD/////////wAAAAAD///8AAAB//X3/////gAAAAAD///wAAAB6+Dv/////EAAAAAD///gAAAPhvbz////8IAAAAAB///AAAAPAp/z///+IIAAAAAB///AAAAA8Af/////EwAAAAAAf/+AAAAH8AP/////BAAAAAAAX/4AAAAP/uv/////gAAAAAAAP8EAAAAP///v////gAAAAAAAD4EAAAA///3z////AAAAAAAAB4AAAAA///3+H//+gAAAAAAAA4gAAAB///7/D+fgAAAAAAAAA9gYAAA///7+B8PQAAAAAAAAAHgAAAB///94B4HggAAAAAAAAA4AAAB////gAwHwwAAAAAAAAAAoAAA///+QAwFgAAAAAAAAAAF/AAAf///wAAEAIAAAAAAAAAB/gAAPv//wAICAAAAAAAAAAAB/8AAAD//gAAGGAAAAAAAAAAD/8AAAD//AAADOAAAAAAAAAAD//AAAD/+AAADOjAAAAAAAAAD//4AAD/8AAABAg8AAAAAAAAD//8AAB/8AAAAgAeAAAAAAAAD//8AAB/8AAAABoIAAAAAAAAB//4AAB/8AAAAAAAAAAAAAAAB//wAAB/8QAAAADAAA//////////////8wAAAAfkAAAAAAAAAP/wAAB/wwAAAAf+AAAAAAAAAP/wAAB/xgAAAD//AAAAAAAAAP/AAAA/xgAAAH//AAAAAAAAAP+AAAA/gAAAAH//gAAAAAAAAf8AAAAfgAAAAD//gAAAAAAAAf8AAAAfAAAAAD//gAAAAAAAAf4AAAAcAAAAADw/gAAAAAAAAfgAAAAAAAAAAAAPAAAAAAAAAfAAAAAAAAAAAAACACAAAAAAA8AAAAAAAAAAAAACAEAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAwgAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAACAAAAAAAGAABEAAAAAAAAAAAEAAAAAAR/8f////gAAAAAAAA+AAAF////5//////wAAABAf+/AAB////////////gAAP////wAAP///////////+AAT////+ADj/////////////gAD/////4AH////////////8AAB/////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"

const ISRAEL = { lon: 34.9, lat: 31.8 }
const RAD = Math.PI / 180

function decodeLand(): Uint8Array {
  const bin = atob(LAND_B64)
  const cells = new Uint8Array(COLS * ROWS)
  for (let i = 0; i < cells.length; i++) {
    cells[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1
  }
  return cells
}

export function DottedGlobe({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const cells = decodeLand()
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let last = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height)
      // Sphere centred horizontally, low in the box so only its crown shows.
      const R = Math.min(width * 0.5, height * 1.0)
      const cx = width / 2
      const cy = height * 1.0 + R * 0.12
      const lon0 = (ISRAEL.lon + Math.sin(time / 7000) * 26) * RAD
      const lat0 = -14 * RAD
      const sinP0 = Math.sin(lat0)
      const cosP0 = Math.cos(lat0)

      const project = (lonDeg: number, latDeg: number) => {
        const lon = lonDeg * RAD
        const lat = latDeg * RAD
        const dl = lon - lon0
        const cosLat = Math.cos(lat)
        const x = cosLat * Math.sin(dl)
        const y = cosP0 * Math.sin(lat) - sinP0 * cosLat * Math.cos(dl)
        const z = sinP0 * Math.sin(lat) + cosP0 * cosLat * Math.cos(dl)
        return { x: cx + R * x, y: cy - R * y, z }
      }

      // Faint lit body so the sphere reads as a sphere, not as loose dots.
      const body = ctx.createRadialGradient(cx, cy - R * 0.6, R * 0.05, cx, cy, R)
      body.addColorStop(0, "rgba(255,255,255,0.11)")
      body.addColorStop(1, "rgba(255,255,255,0.01)")
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      for (let r = 0; r < ROWS; r++) {
        const lat = 90 - (r + 0.5) * (180 / ROWS)
        for (let c = 0; c < COLS; c++) {
          const lon = -180 + (c + 0.5) * (360 / COLS)
          const p = project(lon, lat)
          if (p.z <= 0.02 || p.y < -6 || p.y > height + 6) continue
          const land = cells[r * COLS + c] === 1
          const depth = Math.pow(p.z, 0.65)
          if (land) {
            ctx.fillStyle = `rgba(255,255,255,${(0.28 + 0.62 * depth).toFixed(3)})`
            ctx.beginPath()
            ctx.arc(p.x, p.y, 0.8 + 1.5 * depth, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillStyle = `rgba(255,255,255,${(0.05 + 0.09 * depth).toFixed(3)})`
            ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1)
          }
        }
      }

      // A thin bright limb along the horizon.
      const limb = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.05)
      limb.addColorStop(0, "rgba(255,255,255,0)")
      limb.addColorStop(0.45, "rgba(255,255,255,0.32)")
      limb.addColorStop(1, "rgba(255,255,255,0)")
      ctx.fillStyle = limb
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2)
      ctx.fill()

      const il = project(ISRAEL.lon, ISRAEL.lat)
      if (il.z > 0.05) {
        const pulse = (time % 2200) / 2200
        ctx.strokeStyle = `rgba(242,73,28,${(0.7 * (1 - pulse)).toFixed(3)})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(il.x, il.y, 4 + pulse * 22, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = "#f2491c"
        ctx.shadowColor = "#f2491c"
        ctx.shadowBlur = 14
        ctx.beginPath()
        ctx.arc(il.x, il.y, 4.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }
    }

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || time - last < 33) return
      last = time
      draw(time)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      draw(last)
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(canvas)

    if (reduced) draw(0)
    else raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className={className} />
}
