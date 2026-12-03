// Client-side fallback for free-download pages. The page still calls /api/public/lead-submit first;
// only if that call fails does the visitor get the asset anyway, and the lead is kept on their own
// device (localStorage) and re-sent in the background the next time any of these pages loads.

const KEY = 'scg_pending_leads_v1'
const MAX_PENDING = 5
const MAX_ATTEMPTS = 5

export type PendingLead = {
  full_name: string
  email: string
  tier: string
  source: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
  ref?: string
  referrer?: string
  landing_page?: string
  attempts?: number
}

function read(): PendingLead[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(list: PendingLead[]) {
  try {
    if (list.length === 0) window.localStorage.removeItem(KEY)
    else window.localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_PENDING)))
  } catch {
    /* storage unavailable: nothing more to do */
  }
}

/** Remember a lead whose save failed. Attribution comes from the current URL. */
export function stashPendingLead(
  lead: { full_name: string; email: string; tier: string; source: string },
  opts: { defaultCampaign?: string } = {},
) {
  if (typeof window === 'undefined') return
  const p = new URLSearchParams(window.location.search)
  const pick = (k: string) => p.get(k) ?? undefined
  const entry: PendingLead = {
    ...lead,
    utm_source: pick('utm_source'),
    utm_medium: pick('utm_medium'),
    utm_campaign: pick('utm_campaign') ?? opts.defaultCampaign,
    utm_term: pick('utm_term'),
    utm_content: pick('utm_content'),
    ref: pick('ref'),
    referrer: document.referrer || undefined,
    landing_page: window.location.href.slice(0, 2048),
    attempts: 0,
  }
  const rest = read().filter((l) => !(l.email === entry.email && l.source === entry.source))
  write([...rest, entry])
}

/** Re-send stashed leads once per page load. Drops one after a success or MAX_ATTEMPTS failures. */
export async function retryPendingLeads(): Promise<void> {
  if (typeof window === 'undefined') return
  const list = read()
  if (list.length === 0) return
  const keep: PendingLead[] = []
  for (const lead of list) {
    const { attempts = 0, ...body } = lead
    try {
      const res = await fetch('/api/public/lead-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => null)
      if (res.ok && json?.success) continue
      if (attempts + 1 < MAX_ATTEMPTS) keep.push({ ...lead, attempts: attempts + 1 })
    } catch {
      if (attempts + 1 < MAX_ATTEMPTS) keep.push({ ...lead, attempts: attempts + 1 })
    }
  }
  write(keep)
}
