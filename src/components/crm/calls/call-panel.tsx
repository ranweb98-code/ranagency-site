"use client"

import { ArrowRight, Bot, ClipboardCopy, Phone, Play, Sparkles } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"

import { useToast } from "@/components/crm/shell/toast"
import { Avatar } from "@/components/crm/ui/avatar"
import { Glass } from "@/components/crm/ui/glass"
import { IconButton } from "@/components/crm/ui/icon-button"
import { ItemCard } from "@/components/crm/ui/item-card"
import { Pill } from "@/components/crm/ui/pill"
import { TEMPERATURE, TemperatureTag } from "@/components/crm/ui/temperature"
import { Timeline } from "@/components/crm/ui/timeline"
import { callOutcome, transcriptText } from "@/lib/crm/calls"
import { formatDuration, formatMoney, formatRelative } from "@/lib/crm/format"
import { telLink } from "@/lib/crm/phone"
import type { Contact, CrmData, Message, Temperature } from "@/lib/crm/types"
import { cn } from "@/lib/utils"

export function CallPanel({ data, contact, className, onBack }: { data: CrmData; contact: Contact; className?: string; onBack: () => void }) {
  const toast = useToast()
  const { pack } = data
  const item = data.catalog.find((c) => c.id === contact.itemId)
  const base = data.basePath
  // A real workspace has no recordings or dialling until the phone line is connected: it shows state, not dials.
  const live = !data.demo
  const outcome = callOutcome(contact, pack)
  const messages = useMemo(() => [...contact.messages].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)), [contact.messages])
  const callStart = Date.parse(messages[0]?.at ?? contact.createdAt)

  const stageIndex = pack.stages.findIndex((s) => s.id === contact.stageId)
  const intent = stageIndex >= pack.bookedFromStage ? `קביעת ${pack.vocab.booking}` : "בירור מחיר וזמינות"
  const nextStep =
    contact.handledBy === "human"
      ? `להתקשר חזרה אל ${contact.name.split(" ")[0]}`
      : stageIndex < pack.bookedFromStage
        ? `להציע מועד ל${pack.vocab.booking} ולשלוח פרטים נוספים`
        : `לוודא הגעה ולהכין את השלב הבא: ${pack.stages[Math.min(stageIndex + 1, pack.stages.length - 1)].label}`

  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcriptText({ ...contact, messages }, "הסוכן"))
      toast("התמלול הועתק")
    } catch {
      toast("לא הצלחנו להעתיק. אפשר לסמן את הטקסט ולהעתיק ידנית.")
    }
  }

  return (
    <>
      <Glass className={cn("flex min-h-0 flex-col overflow-hidden", className)}>
        {/* header */}
        <header className="flex items-center gap-3 border-b border-black/[0.06] px-3.5 py-3 md:px-5">
          <IconButton label="חזרה לרשימה" size="md" onClick={onBack} className="lg:hidden">
            <ArrowRight />
          </IconButton>
          <Avatar name={contact.name} size="md" />
          <div className="min-w-0 flex-1">
            <Link href={`${base}/contacts/${contact.id}`} className="block truncate text-[15px] font-medium hover:underline">
              {contact.name}
            </Link>
            <p className="truncate text-xs text-crm-muted">
              {contact.phone ? <bdi dir="ltr">{contact.phone}</bdi> : "אין מספר טלפון"} · {pack.stages[stageIndex]?.label}
            </p>
          </div>
          <Pill tone={outcome.tone}>{outcome.label}</Pill>
        </header>

        {/* Below the wide layout there is no side column, so the lead's temperature sits in a strip of its own. */}
        <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.06] px-3.5 py-2 md:px-5 xl:hidden">
          <TemperatureTag temperature={contact.temperature} />
        </div>

        <div className="crm-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-3.5 py-4 md:px-5">
          <RecordingCard seconds={contact.callSeconds} seed={contact.id} live={live} />

          <div className="rounded-[22px] bg-white/70 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-medium">
              <Sparkles className="size-3.5" aria-hidden />
              סיכום השיחה
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed">{contact.summary || "הסיכום יופיע אחרי שהשיחה תסתיים."}</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              <li><Pill tone={outcome.tone}>תוצאה: {outcome.label}</Pill></li>
              <li><Pill tone="soft">כוונה: {intent}</Pill></li>
              <li><Pill tone="warm">שווי משוער {formatMoney(contact.value)}</Pill></li>
              {contact.tags.map((t) => (
                <li key={t}><Pill tone="soft">{t}</Pill></li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs text-crm-muted">הצעד הבא: {nextStep}</p>
          </div>

          {/* transcript */}
          <section aria-label="תמלול השיחה">
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <h3 className="text-[13px] font-medium">תמלול</h3>
              {messages.length ? (
                <button type="button" onClick={copyTranscript} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-crm-ink/70 transition-colors hover:bg-black/[0.06] focus-visible:outline-2 focus-visible:outline-crm-ink">
                  <ClipboardCopy className="size-3.5" aria-hidden />
                  העתקת התמלול
                </button>
              ) : null}
            </div>
            <div className="space-y-2">
              {messages.map((message) => (
                <TranscriptTurn key={message.id} message={message} caller={contact.name.split(" ")[0]} offsetSeconds={Math.max(0, Math.round((Date.parse(message.at) - callStart) / 1000))} />
              ))}
              {messages.length === 0 ? <p className="py-6 text-center text-[13px] text-crm-muted">עוד אין תמלול לשיחה הזו.</p> : null}
            </div>
          </section>
        </div>

        {/* actions */}
        <div className="flex items-center gap-2 border-t border-black/[0.06] p-3 md:p-4">
          <CallBackButton contact={contact} live={live} />
        </div>
      </Glass>

      {/* context column — wide screens only; the full card is one tap away */}
      <aside className="hidden min-h-0 xl:block" aria-label="הקשר ופעילות">
        <Glass className="flex h-full flex-col overflow-hidden">
          <div className="crm-scroll min-h-0 flex-1 overflow-y-auto p-4">
            <LeadStatus contact={contact} now={data.now} stage={pack.stages[stageIndex]?.label} live={live} />
            {item ? (
              <div className="mt-4">
                <ItemCard item={item} icon={pack.catalogIcon} label={`${pack.vocab.catalogItem} שמעניין`} />
              </div>
            ) : null}
            <h3 className="mb-2 mt-5 text-[13px] font-medium">פעילות</h3>
            <Timeline events={contact.timeline} now={data.now} />
          </div>
        </Glass>
      </aside>
    </>
  )
}

/** Call the lead back. In the demo the numbers are made up and could belong to a real
 *  person, so there the button explains itself instead of dialling. */
function CallBackButton({ contact, live }: { contact: Contact; live: boolean }) {
  const toast = useToast()
  if (!contact.phone) return null
  const tel = live ? telLink(contact.phone) : null
  const cls = cn(
    "inline-flex items-center justify-center gap-1.5 rounded-full bg-crm-ink text-xs font-medium text-white transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crm-ink",
    "w-full px-4 py-3 text-sm",
  )
  const label = `התקשרות חזרה אל ${contact.name.split(" ")[0]}`
  return tel ? (
    <a href={tel} className={cls}>
      <Phone className="size-3.5" aria-hidden />
      {label}
    </a>
  ) : (
    <button type="button" onClick={() => toast("בהדגמה המספרים בדויים ולכן לא מתקשרים באמת. בעסק אמיתי הכפתור מחייג.")} className={cls}>
      <Phone className="size-3.5" aria-hidden />
      {label}
    </button>
  )
}

const ORDER: Temperature[] = ["cold", "warm", "hot"]

/** Where this lead stands, said three ways: the temperature in words, on a scale, and what to do. */
function LeadStatus({ contact, now, stage }: { contact: Contact; now: string; stage?: string; live: boolean }) {
  const t = TEMPERATURE[contact.temperature]
  return (
    <section aria-label="מצב הליד" className="rounded-[22px] bg-white/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-medium">מצב הליד</h3>
        <TemperatureTag temperature={contact.temperature} className="text-xs" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1" role="img" aria-label={`חום הליד: ${t.label}`}>
        {ORDER.map((level) => (
          <div key={level}>
            <span className={cn("block h-2 rounded-full", ORDER.indexOf(level) <= ORDER.indexOf(contact.temperature) ? TEMPERATURE[contact.temperature].solid : "bg-black/[0.08]")} />
            <span className={cn("mt-1 block text-center text-[10px]", level === contact.temperature ? "font-semibold text-crm-ink" : "text-crm-muted")}>{TEMPERATURE[level].label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-xs leading-relaxed">{t.hint}</p>
      {contact.phone ? null : <p className="mt-2 rounded-2xl bg-black/[0.05] px-3 py-2 text-xs leading-relaxed">המתקשר לא השאיר מספר, ולכן אי אפשר להתקשר חזרה.</p>}
      <dl className="mt-3 space-y-1.5 text-xs">
        {stage ? (
          <div className="flex justify-between gap-3">
            <dt className="text-crm-muted">שלב</dt>
            <dd className="font-medium">{stage}</dd>
          </div>
        ) : null}
        {contact.callSeconds ? (
          <div className="flex justify-between gap-3">
            <dt className="text-crm-muted">משך השיחה</dt>
            <dd className="font-medium tabular-nums">{formatDuration(contact.callSeconds)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-3">
          <dt className="text-crm-muted">טיפול</dt>
          <dd className="font-medium">{contact.handledBy === "human" ? "ממתין לך" : "הסוכן"}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-crm-muted">שיחה אחרונה</dt>
          <dd className="font-medium">{formatRelative(contact.lastContactAt, now)}</dd>
        </div>
      </dl>
      <div className="mt-3.5">
        <CallBackButton contact={contact} live />
      </div>
    </section>
  )
}

function TranscriptTurn({ message, caller, offsetSeconds }: { message: Message; caller: string; offsetSeconds: number }) {
  const agent = message.from !== "customer"
  return (
    <div className="flex gap-2.5">
      <span className="w-9 shrink-0 pt-1 text-end text-[10px] tabular-nums text-crm-muted" dir="ltr">{formatDuration(offsetSeconds)}</span>
      <div className="min-w-0 flex-1">
        <p className={cn("mb-0.5 flex items-center gap-1 text-[11px] font-semibold", agent ? "text-crm-accent" : "text-crm-ink/70")}>
          {agent ? <Bot className="size-3" aria-hidden /> : null}
          {agent ? "הסוכן" : caller}
        </p>
        <p className={cn("rounded-[18px] px-3.5 py-2 text-[13.5px] leading-relaxed", agent ? "bg-white/70" : "bg-black/[0.045]")}>{message.text}</p>
      </div>
    </div>
  )
}

/** Where the recording of the call will play. Recordings arrive with the phone
 *  line, so for now it is the shape of the player and an honest note. */
function RecordingCard({ seconds, seed, live }: { seconds?: number; seed: string; live: boolean }) {
  const toast = useToast()
  const bars = Array.from({ length: 40 }, (_, i) => 20 + ((seed.charCodeAt(i % seed.length) * (i + 3)) % 70))
  return (
    <div className="flex items-center gap-3 rounded-[22px] bg-white/70 px-4 py-3">
      <button
        type="button"
        aria-label="הפעלת ההקלטה"
        onClick={() => toast(live ? "ההקלטה תופיע כאן כשהסוכן יחובר לקו הטלפון." : "בהדגמה אין הקלטה אמיתית. בעסק אמיתי כאן מנגנים את השיחה.")}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-crm-ink text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crm-ink"
      >
        <Play className="size-4 rtl:-scale-x-100" aria-hidden />
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium">הקלטת השיחה{seconds ? ` · ${formatDuration(seconds)}` : ""}</p>
        <div className="mt-1.5 flex h-5 items-center gap-[2px]" aria-hidden>
          {bars.map((h, i) => (
            <span key={i} className="w-[3px] rounded-full bg-crm-ink/35" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}
