import type { CSSProperties } from "react"

import type { BrandTheme } from "./types"

/** The only place a tenant's brand becomes CSS: every colour in the CRM reads
 *  these variables, so a client's identity is data, not code. */
const NEUTRAL = { accent: "#0a0a0a", accent2: "#3d3d3d", warm: "#d4d4d4", ink: "#0a0a0a", bgFrom: "#f3f3f3", bgTo: "#fafafa" }

export function themeStyle(brand: BrandTheme): CSSProperties {
  void brand // see NEUTRAL: every tenant shares one palette for now
  return {
    // One serious black-and-white palette for every industry (Dec 2026): the
    // per-industry pastel colours looked childish. The tenant's brand colours
    // stay in the data, so a client's own identity can come back later.
    "--crm-accent": NEUTRAL.accent,
    "--crm-accent-2": NEUTRAL.accent2,
    "--crm-warm": NEUTRAL.warm,
    "--crm-ink": NEUTRAL.ink,
    "--crm-bg-from": NEUTRAL.bgFrom,
    "--crm-bg-to": NEUTRAL.bgTo,
  } as CSSProperties
}
