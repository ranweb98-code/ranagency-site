"use client"

import { Phone, User, UserPlus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent, type ReactNode } from "react"

import { fieldClass, primaryButtonClass } from "@/components/crm/ui/field"
import { IconButton } from "@/components/crm/ui/icon-button"
import { Modal } from "@/components/crm/ui/modal"
import { Select } from "@/components/crm/ui/select"
import { cn } from "@/lib/utils"
import { useToast } from "./toast"

function Labeled({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="px-2 text-[12px] font-medium text-crm-muted">
        {label}
        {optional ? <span className="font-normal opacity-70"> · לא חובה</span> : null}
      </p>
      {children}
    </div>
  )
}

export interface LeadInput {
  name: string
  phone: string
  itemId: string
}
export type CreateLead = (input: LeadInput) => Promise<{ ok: true } | { ok: false; error: string }>

/** Manual lead entry — for the walk-in or the call no agent took. */
export function NewLeadDialog({
  open,
  onClose,
  personLabel,
  items,
  createLead,
}: {
  open: boolean
  onClose: () => void
  personLabel: string
  items: { id: string; title: string }[]
  /** Given in a real workspace; the demo has nothing to save to. */
  createLead?: CreateLead
}) {
  const toast = useToast()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!createLead) {
      // Demo build: the toast says so rather than pretending the lead exists.
      toast("בגרסת ההדגמה הליד לא נשמר. בעסק אמיתי הוא נשמר ומופיע בכל המסכים.")
      onClose()
      return
    }

    const form = event.currentTarget
    const data = new FormData(form)
    setError(null)
    startTransition(async () => {
      const result = await createLead({
        name: String(data.get("name") ?? ""),
        phone: String(data.get("phone") ?? ""),
        itemId: String(data.get("item") ?? ""),
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      form.reset()
      toast("הליד נוסף")
      onClose()
      router.refresh()
    })
  }

  return (
    <Modal open={open} onClose={onClose} label="הוספת ליד" variant="bottom" className="md:!fixed md:!inset-0 md:!m-auto md:!h-fit md:!w-[min(92vw,30rem)]">
      <form onSubmit={submit} className="crm-panel overflow-hidden rounded-t-[32px] p-6 md:rounded-[32px]">
        <div className="mb-6 flex items-start gap-3.5">
          <span
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-full text-[var(--crm-accent)]"
            style={{ backgroundColor: "color-mix(in srgb, var(--crm-accent) 14%, white)" }}
          >
            <UserPlus className="size-6" />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="text-xl font-semibold leading-tight">ליד חדש</h2>
            <p className="mt-1 text-[13px] leading-snug text-crm-muted">שם ופרט ליצירת קשר מספיקים. אפשר להשלים את השאר אחר כך.</p>
          </div>
          <IconButton label="סגירה" size="sm" onClick={onClose}>
            <X />
          </IconButton>
        </div>

        <div className="space-y-4">
          <Labeled label={`שם ה${personLabel}`}>
            <div className="relative">
              <User aria-hidden className="pointer-events-none absolute start-4 top-1/2 size-[18px] -translate-y-1/2 text-crm-muted" />
              <input name="name" required placeholder="דנה כהן" className={cn(fieldClass, "ps-12")} aria-label="שם" autoComplete="off" />
            </div>
          </Labeled>
          <Labeled label="טלפון">
            <div className="relative">
              <Phone aria-hidden className="pointer-events-none absolute start-4 top-1/2 size-[18px] -translate-y-1/2 text-crm-muted" />
              <input name="phone" required type="tel" inputMode="tel" dir="ltr" placeholder="050-000-0000" className={cn(fieldClass, "pe-12 text-end")} aria-label="טלפון" />
            </div>
          </Labeled>
          <Labeled label="מתעניין ב" optional>
            <Select
              name="item"
              label="מתעניין ב"
              placeholder="בחירה מהרשימה"
              options={[{ value: "", label: "בלי העדפה" }, ...items.map((item) => ({ value: item.id, label: item.title }))]}
            />
          </Labeled>
        </div>
        {error ? (
          <p role="alert" className="mt-4 text-[13px] text-[#b3261e]">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={cn(primaryButtonClass, "mt-6 w-full")}>
          <UserPlus className="size-[18px]" aria-hidden />
          {pending ? "שומר…" : "הוספת ליד"}
        </button>
      </form>
    </Modal>
  )
}
