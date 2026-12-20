"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "motion/react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"

import type { DemoVideoSource } from "@/components/site/demo-video-config"
import { cn } from "@/lib/utils"

const FRAME: Record<DemoVideoSource["orientation"], string> = {
  landscape: "aspect-video w-full",
  portrait: "aspect-[9/16] w-full max-w-[340px]",
}

/** The walkthrough player. It starts only on a tap, because the clip has a
 *  voice and browsers will not start sound by themselves; it pauses on its
 *  own when scrolled away so it never talks over another section. */
export function DemoVideo({ video, className }: { video: DemoVideoSource; className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const inView = useInView(frameRef, { amount: 0.25 })

  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!inView) videoRef.current?.pause()
  }, [inView])

  const toggle = () => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      setStarted(true)
      void el.play()
    } else {
      el.pause()
    }
  }

  const seek = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = videoRef.current
    if (!el || !Number.isFinite(el.duration)) return
    const rect = event.currentTarget.getBoundingClientRect()
    el.currentTime = ((event.clientX - rect.left) / rect.width) * el.duration
  }

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative mx-auto overflow-hidden rounded-[1.75rem] bg-black ring-1 ring-white/15 shadow-[0_30px_60px_-34px_rgba(0,0,0,0.9)] md:rounded-[2rem]",
        FRAME[video.orientation],
        className,
      )}
    >
      <video
        ref={videoRef}
        className="size-full object-cover"
        src={`${video.src}#t=0.1`}
        poster={video.poster}
        preload="metadata"
        playsInline
        muted={muted}
        aria-label={video.label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setStarted(false)
          setProgress(0)
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget
          if (el.duration) setProgress(el.currentTime / el.duration)
        }}
        onClick={toggle}
      />

      <span className="pointer-events-none absolute start-3.5 top-3.5 whitespace-nowrap rounded-full bg-black/55 px-3.5 py-1.5 text-[12.5px] font-semibold text-white ring-1 ring-white/15 md:start-5 md:top-5">
        {video.label}
      </span>

      {!started ? (
        <button
          type="button"
          onClick={toggle}
          aria-label="הפעלת הסרטון"
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/15"
        >
          <span className="flex items-center gap-2.5 whitespace-nowrap rounded-full bg-white px-6 py-3.5 text-[14px] font-semibold text-ran-text-on-light shadow-[0_14px_30px_-12px_rgba(0,0,0,0.7)] transition-transform active:scale-[0.97]">
            <Play className="size-4 fill-current" aria-hidden />
            לצפייה, עם סאונד
          </span>
        </button>
      ) : (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3.5 pt-8">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "השהיה" : "המשך"}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
          </button>
          <div dir="ltr" onClick={seek} className="group flex h-6 flex-1 cursor-pointer items-center">
            <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/25">
              <span
                className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-ran-brand"
                // progress is the one live value; a transform keeps it off layout
                style={{ transform: `scaleX(${progress})` }}
              />
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "הפעלת קול" : "השתקה"}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      )}
    </div>
  )
}
