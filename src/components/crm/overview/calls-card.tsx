"use client"

import { useMemo, useState } from "react"

import { SectionCard } from "@/components/crm/ui/section-card"
import { Ltr } from "@/components/crm/ui/ltr"
import { callOutcome } from "@/lib/crm/calls"
import type { CrmData } from "@/lib/crm/types"
import { cn } from "@/lib/utils"

const DAY = 86_400_000
const DAYS = 30

interface Bucket {
  from: number
  label: string
  booked: number
  other: number
  total: number
}

/** Calls per day over the last month, split into the ones that ended in a
 *  booking and the rest. Read off the same contacts the rest of the dashboard
 *  uses, so the chart and the call log always agree. */
function buildBuckets(data: CrmData): Bucket[] {
  const end = new Date(data.now)
  end.setHours(23, 59, 59, 999)
  const endMs = end.getTime()
  const buckets: Bucket[] = Array.from({ length: DAYS }, (_, i) => {
    const from = endMs + 1 - (DAYS - i) * DAY
    return { from, label: String(new Date(from).getDate()), booked: 0, other: 0, total: 0 }
  })
  for (const c of data.contacts) {
    const t = Date.parse(c.createdAt)
    const idx = Math.floor((t - buckets[0].from) / DAY)
    if (idx < 0 || idx >= DAYS) continue
    const booked = callOutcome(c, data.pack).id === "booked"
    buckets[idx][booked ? "booked" : "other"] += 1
    buckets[idx].total += 1
  }
  // the page is right-to-left: oldest day on the right, today on the left
  return buckets
}

export function CallsCard({ data, className }: { data: CrmData; className?: string }) {
  const buckets = useMemo(() => buildBuckets(data), [data])
  const [active, setActive] = useState<number | null>(null)
  const top = Math.max(4, ...buckets.map((b) => b.total))
  const total = buckets.reduce((s, b) => s + b.total, 0)
  const booked = buckets.reduce((s, b) => s + b.booked, 0)
  const rate = total ? Math.round((booked / total) * 100) : 0
  const shown = active === null ? null : buckets[active]

  return (
    <SectionCard title="שיחות ב־30 הימים האחרונים" className={className}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <p className="text-[34px] font-semibold leading-none tracking-tight tabular-nums">
            <Ltr>{shown ? shown.total : total}</Ltr>
          </p>
          <p className="mt-1.5 text-[12.5px] text-crm-muted">
            {shown ? `שיחות ביום ${shown.label}, ${shown.booked} מהן נקבעו` : `שיחות, ${booked} מהן נקבעו (${rate}%)`}
          </p>
        </div>
        <ul className="flex items-center gap-4 text-[12px] text-crm-muted">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-[3px] bg-crm-ink" />
            נקבע
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-[3px] bg-black/20" />
            אחר
          </li>
        </ul>
      </div>

      <figure className="mt-5">
        <figcaption className="sr-only">שיחות לפי יום, מחולקות לשיחות שהסתיימו בקביעת תור ולשאר.</figcaption>
        <div className="relative h-[150px] md:h-[170px]" onPointerLeave={() => setActive(null)}>
          {[0, 1, 2, 3].map((k) => (
            <span key={k} aria-hidden className="absolute inset-x-0 h-px bg-black/[0.08]" style={{ bottom: `${(k / 3) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end">
            {buckets.map((b, i) => (
              <div
                key={b.from}
                className="flex h-full min-w-0 flex-1 items-end justify-center"
                onPointerEnter={() => setActive(i)}
              >
                {b.total > 0 ? (
                  <span
                    aria-hidden
                    className={cn("flex w-[min(62%,16px)] flex-col-reverse overflow-hidden rounded-t-[4px] transition-opacity", active !== null && active !== i && "opacity-45")}
                    style={{ height: `${(b.total / top) * 100}%` }}
                  >
                    <span className="bg-crm-ink" style={{ height: `${(b.booked / b.total) * 100}%` }} />
                    <span className="flex-1 bg-black/20" />
                  </span>
                ) : (
                  <span aria-hidden className="h-[2px] w-[min(62%,16px)] rounded-full bg-black/15" />
                )}
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden className="mt-2 flex text-[10.5px] text-crm-muted tabular-nums">
          {buckets.map((b, i) => (
            <div key={b.from} className="flex min-w-0 flex-1 justify-center">
              {(DAYS - 1 - i) % 4 === 0 ? <span className={cn(i === DAYS - 1 && "font-semibold text-crm-ink")}>{b.label}</span> : null}
            </div>
          ))}
        </div>
        <table className="sr-only">
          <caption>שיחות לפי יום</caption>
          <thead>
            <tr>
              <th>יום</th>
              <th>שיחות</th>
              <th>נקבעו</th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((b) => (
              <tr key={b.from}>
                <td>{b.label}</td>
                <td>{b.total}</td>
                <td>{b.booked}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    </SectionCard>
  )
}
