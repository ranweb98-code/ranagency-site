"use client"

import { Phone, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { Avatar } from "@/components/crm/ui/avatar"
import { Glass } from "@/components/crm/ui/glass"
import { PageHeader } from "@/components/crm/ui/page-header"
import { Pill } from "@/components/crm/ui/pill"
import { Segmented } from "@/components/crm/ui/segmented"
import { TEMPERATURE, TemperatureTag } from "@/components/crm/ui/temperature"
import { callOutcome, type CallOutcomeId } from "@/lib/crm/calls"
import { formatDuration, formatRelative } from "@/lib/crm/format"
import type { Contact, CrmData, Temperature } from "@/lib/crm/types"
import { cn } from "@/lib/utils"
import { CallPanel } from "./call-panel"

type Filter = "all" | "unread" | CallOutcomeId | Temperature
type Sort = "recent" | "hot"

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "הכול" },
  { value: "callback", label: "ממתינות לחזרה" },
  { value: "booked", label: "נקבעו" },
  { value: "unread", label: "לא נבדקו" },
]
const TEMPERATURES: Temperature[] = ["hot", "warm", "cold"]
const RANK: Record<Temperature, number> = { hot: 0, warm: 1, cold: 2 }

export function CallsView({ data, initialId }: { data: CrmData; initialId?: string }) {
  const lastStage = data.pack.stages[data.pack.stages.length - 1].id
  // Calls about deals that already closed are history, not the log you work from.
  const calls = useMemo(() => data.contacts.filter((c) => c.stageId !== lastStage), [data.contacts, lastStage])

  const [filter, setFilter] = useState<Filter>("all")
  const [sort, setSort] = useState<Sort>("recent")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState(() => (calls.some((c) => c.id === initialId) ? (initialId as string) : calls[0]?.id))
  const [panelOpen, setPanelOpen] = useState(Boolean(initialId))

  const count = (t: Temperature) => calls.filter((c) => c.temperature === t).length
  const visible = calls
    .filter((c) => {
      if (filter === "unread" && !c.unread) return false
      if ((filter === "callback" || filter === "booked") && callOutcome(c, data.pack).id !== filter) return false
      if (filter in TEMPERATURE && c.temperature !== filter) return false
      const q = query.trim()
      return !q || c.name.includes(q) || c.phone.replace(/-/g, "").includes(q.replace(/-/g, ""))
    })
    // "hottest first" keeps the newest call on top within each temperature
    .sort((a, b) => (sort === "hot" ? RANK[a.temperature] - RANK[b.temperature] : 0) || Date.parse(b.lastContactAt) - Date.parse(a.lastContactAt))
  const selected = calls.find((c) => c.id === selectedId) ?? calls[0]
  const unreviewed = calls.filter((c) => c.unread).length
  const waiting = calls.filter((c) => c.handledBy === "human").length

  return (
    <div>
      <PageHeader title="שיחות" eyebrow={`${calls.length} שיחות · ${waiting} ממתינות לחזרה שלך · ${unreviewed} לא נבדקו`} />

      <div className="grid h-[calc(100dvh-250px)] min-h-[540px] gap-3 md:h-[calc(100dvh-220px)] md:gap-4 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)_300px]">
        {/* ── call log ────────────────────────────────────────────── */}
        <Glass className={cn("flex min-h-0 flex-col p-3", panelOpen && "max-lg:hidden")}>
          <label className="mb-2.5 flex items-center gap-2 rounded-full bg-black/[0.06] px-4 py-2.5 text-sm">
            <Search className="size-4 text-crm-muted" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="חיפוש שם או טלפון"
              aria-label="חיפוש שיחה"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-crm-muted"
            />
          </label>
          <div role="radiogroup" aria-label="סינון שיחות" className="crm-hide-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors", filter === f.value ? "bg-crm-ink text-white" : "bg-black/[0.06] text-crm-ink/70 hover:bg-black/10")}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* How warm the caller was: a row of its own, with how many in each,
              because it is the question the owner opens this screen to answer. */}
          <div role="radiogroup" aria-label="סינון לפי חום הליד" className="mb-2.5 grid grid-cols-3 gap-1.5">
            {TEMPERATURES.map((t) => {
              const { label, icon: Icon, tag } = TEMPERATURE[t]
              const on = filter === t
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setFilter(on ? "all" : t)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crm-ink",
                    on ? tag : "bg-black/[0.06] text-crm-ink/75 hover:bg-black/10",
                  )}
                >
                  {t === "hot" ? <Icon className="size-3.5" aria-hidden /> : null}
                  {label}
                  <span className={cn("tabular-nums", on ? "opacity-90" : "text-crm-muted")}>{count(t)}</span>
                </button>
              )
            })}
          </div>
          <Segmented<Sort>
            label="מיון השיחות"
            value={sort}
            onChange={setSort}
            className="mb-2.5 w-full [&>button]:flex-1"
            options={[
              { value: "recent", label: "אחרונות קודם" },
              { value: "hot", label: "חמים קודם" },
            ]}
          />

          <ul className="crm-scroll -me-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pe-1">
            {visible.length === 0 ? <li className="px-4 py-10 text-center text-sm text-crm-muted">אין שיחות שמתאימות לסינון</li> : null}
            {visible.map((c) => (
              <li key={c.id}>
                <CallRow
                  contact={c}
                  data={data}
                  active={c.id === selected?.id}
                  onSelect={() => {
                    setSelectedId(c.id)
                    setPanelOpen(true)
                  }}
                />
              </li>
            ))}
          </ul>
        </Glass>

        {/* ── call + context ──────────────────────────────────────── */}
        {selected ? <CallPanel key={selected.id} data={data} contact={selected} className={cn(!panelOpen && "max-lg:hidden")} onBack={() => setPanelOpen(false)} /> : null}
      </div>
    </div>
  )
}

function CallRow({ contact, data, active, onSelect }: { contact: Contact; data: CrmData; active: boolean; onSelect: () => void }) {
  const outcome = callOutcome(contact, data.pack)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active}
      className={cn("relative flex w-full items-start gap-3 rounded-[22px] p-3 text-start transition-colors", active ? "bg-white shadow-[0_10px_30px_-18px_rgba(24,32,64,0.5)]" : "hover:bg-white/55")}
    >
      {/* the same colour as the tag, as a stripe down the edge: scanning a long list by hue */}
      <span aria-hidden className="absolute inset-y-3.5 end-1 w-1 rounded-full" style={{ backgroundColor: TEMPERATURE[contact.temperature].edge }} />
      <Avatar name={contact.name} size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className={cn("truncate text-[13.5px]", contact.unread ? "font-semibold" : "font-medium")}>{contact.name}</span>
          <span className="shrink-0 text-[10.5px] text-crm-muted">{formatRelative(contact.lastContactAt, data.now)}</span>
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          <Pill tone={outcome.tone} className="text-[10px]">{outcome.label}</Pill>
          <TemperatureTag temperature={contact.temperature} className="py-0 text-[10px]" />
          {contact.callSeconds ? (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-crm-muted">
              <Phone className="size-2.5" aria-hidden />
              {formatDuration(contact.callSeconds)}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2 pe-2.5">
          <span className={cn("truncate text-xs", contact.unread ? "text-crm-ink" : "text-crm-muted")}>{contact.summary || "אין סיכום לשיחה"}</span>
          {contact.unread ? <span aria-label="לא נבדקה" className="size-2 shrink-0 rounded-full bg-crm-accent" /> : null}
        </span>
      </span>
    </button>
  )
}
