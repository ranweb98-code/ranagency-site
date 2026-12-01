import type { Contact, IndustryPack } from "./types"

// A phone agent's work ends in one of a few ways. The workspace never stores
// this: it is read off what the call produced (a booking on the calendar, a
// lead waiting for the owner, how warm the caller was), so real and demo
// workspaces say the same thing about the same call.

export type CallOutcomeId = "callback" | "booked" | "hot" | "info"

export interface CallOutcome {
  id: CallOutcomeId
  label: string
  tone: "ink" | "accent" | "warm" | "soft"
}

export function callOutcome(contact: Contact, pack: IndustryPack): CallOutcome {
  const stageIndex = pack.stages.findIndex((s) => s.id === contact.stageId)
  if (contact.handledBy === "human") return { id: "callback", label: "ממתין לחזרה שלך", tone: "ink" }
  if (stageIndex >= pack.bookedFromStage) return { id: "booked", label: `נקבע: ${pack.vocab.booking}`, tone: "accent" }
  if (contact.temperature === "hot") return { id: "hot", label: "מתעניין, כדאי לחזור", tone: "warm" }
  return { id: "info", label: "ביקש פרטים", tone: "soft" }
}

/** A call's transcript as plain text, for copying out of the product. */
export function transcriptText(contact: Contact, agentName: string): string {
  const first = Date.parse(contact.messages[0]?.at ?? "")
  return contact.messages
    .map((m) => {
      const secs = Math.max(0, Math.round((Date.parse(m.at) - first) / 1000))
      const stamp = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`
      return `[${stamp}] ${m.from === "customer" ? contact.name : agentName}: ${m.text}`
    })
    .join("\n")
}
