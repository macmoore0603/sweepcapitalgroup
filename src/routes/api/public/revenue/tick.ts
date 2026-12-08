import { safeGreetingName } from '@/lib/email-templates/nurture-shared'
import { createFileRoute } from '@tanstack/react-router'
import { enqueueTemplateEmail, serverSupabase } from '@/lib/email/send.server'
import { joinSummaryForEmail } from '@/lib/call-join'
import { bookPageUrl, icsDownloadUrl } from '@/lib/calendar-invite'

const SITE_URL = 'https://sweepcapitalgroup.com'
const DEFAULT_OFFSETS = [3, 7]
const DEFAULT_RECOVERY_MIN = 60

async function loadSettings(supabase: any) {
  const { data } = await supabase
    .from('revenue_settings')
    .select('nurture_day_offsets,recovery_window_minutes')
    .eq('id', 1).maybeSingle()
  const offsetsRaw = data?.nurture_day_offsets
  const offsets = Array.isArray(offsetsRaw)
    ? offsetsRaw.map((n: any) => Number(n)).filter((n) => Number.isFinite(n) && n > 0)
    : DEFAULT_OFFSETS
  return {
    offsets: (offsets.length ? offsets : DEFAULT_OFFSETS).slice().sort((a, b) => a - b),
    recoveryMin: data?.recovery_window_minutes ?? DEFAULT_RECOVERY_MIN,
  }
}

const RECOVERY2_DELAY_MS = 48 * 60 * 60 * 1000 // 48h after the first recovery email

async function processAbandoned(recoveryMin: number) {
  const supabase: any = serverSupabase()
  const cutoff = new Date(Date.now() - recoveryMin * 60 * 1000).toISOString()
  const { data: intents } = await supabase
    .from('checkout_intents')
    .select('*')
    .eq('status', 'open')
    .is('recovery_sent_at', null)
    .lt('created_at', cutoff)
    .limit(25)
  let sent = 0
  for (const it of intents ?? []) {
    if (!it.email) continue
    const r = await enqueueTemplateEmail({
      templateName: 'abandoned-checkout',
      recipientEmail: it.email,
      data: { productName: it.product_name, resumeUrl: SITE_URL },
      idempotencyKey: `abandon-${it.stripe_session_id}`,
      label: 'abandoned-checkout',
    })
    if ((r as any).queued) sent++
    await supabase.from('checkout_intents')
      .update({ recovery_sent_at: new Date().toISOString() })
      .eq('id', it.id)
  }

  // Second follow-up: 48h after the first recovery email, if they still haven't bought.
  // Wrapped in try/catch so a missing recovery2_sent_at column (pre-migration) can't break first-pass sends.
  try {
    const cutoff2 = new Date(Date.now() - RECOVERY2_DELAY_MS).toISOString()
    const { data: intents2, error } = await supabase
      .from('checkout_intents')
      .select('*')
      .eq('status', 'open')
      .not('recovery_sent_at', 'is', null)
      .is('recovery2_sent_at', null)
      .lt('recovery_sent_at', cutoff2)
      .limit(25)
    if (error) throw error
    for (const it of intents2 ?? []) {
      if (!it.email) continue
      const r = await enqueueTemplateEmail({
        templateName: 'abandoned-checkout-2',
        recipientEmail: it.email,
        data: { productName: it.product_name, resumeUrl: SITE_URL },
        idempotencyKey: `abandon2-${it.stripe_session_id}`,
        label: 'abandoned-checkout-2',
      })
      if ((r as any).queued) sent++
      await supabase.from('checkout_intents')
        .update({ recovery2_sent_at: new Date().toISOString() })
        .eq('id', it.id)
    }
  } catch (e) {
    console.error('abandoned-checkout-2 follow-up skipped:', e)
  }
  return sent
}

async function processNurture(offsets: number[]) {
  const supabase: any = serverSupabase()
  const now = new Date().toISOString()
  const maxStep = Math.min(offsets.length, 3) // we have templates for up to 3 nurture emails
  const { data: rows } = await supabase
    .from('nurture_state')
    .select('*')
    .eq('stopped', false)
    .lt('next_send_at', now)
    .lt('step', maxStep + 1)
    .limit(25)
  // Personal booking links: /book?lead=&token= opens the scheduler directly, so a nurture reader
  // doesn't refill the /call form (and create a duplicate lead). Rows without a lead fall back to /call.
  const leadIds = (rows ?? []).map((r: any) => r.lead_id).filter(Boolean)
  const tokens = new Map<string, string>()
  if (leadIds.length) {
    const { data: leadRows, error: tokenError } = await supabase
      .from('leads')
      .select('id, booking_token')
      .in('id', leadIds)
    if (tokenError) console.error('nurture booking-token lookup failed', { error: tokenError })
    for (const l of leadRows ?? []) if (l.booking_token) tokens.set(l.id, l.booking_token)
  }
  let sent = 0
  for (const s of rows ?? []) {
    const nextStep = s.step + 1
    const token = s.lead_id ? tokens.get(s.lead_id) : undefined
    const bookingUrl = token ? `${SITE_URL}/book?lead=${s.lead_id}&token=${token}` : undefined
    const templates = ['nurture-day3', 'nurture-day7', 'nurture-day14']
    const template = nextStep <= maxStep ? templates[nextStep - 1] : null
    if (template) {
      const r = await enqueueTemplateEmail({
        templateName: template,
        recipientEmail: s.email,
        data: { name: s.name, siteUrl: SITE_URL, tier: s.tier, bookingUrl },
        idempotencyKey: `nurture-${s.id}-${nextStep}`,
        label: template,
      })
      if ((r as any).queued) sent++
    }
    const nextOffset = offsets[nextStep] ?? 0 // days until step after next
    const gapDays = nextOffset > 0 ? Math.max(1, nextOffset - (offsets[nextStep - 1] ?? 0)) : 0
    await supabase.from('nurture_state').update({
      step: nextStep,
      last_sent_at: now,
      next_send_at: new Date(Date.now() + gapDays * 24 * 60 * 60 * 1000).toISOString(),
      stopped: nextStep >= maxStep,
    }).eq('id', s.id)
  }
  return sent
}


async function processOutbound() {
  const supabase: any = serverSupabase()
  const now = new Date().toISOString()
  const { data: rows } = await supabase
    .from('outbound_contacts')
    .select('*')
    .in('status', ['queued', 'contacted'])
    .lt('next_send_at', now)
    .lt('step', 3)
    .limit(30)
  let sent = 0
  const STEP_GAP_DAYS = [2, 3] // gaps between step 1→2, 2→3
  for (const c of rows ?? []) {
    const nextStep = (c.step ?? 0) + 1
    const template = `outbound-${nextStep}`
    const r = await enqueueTemplateEmail({
      templateName: template,
      recipientEmail: c.email,
      data: {
        name: c.name,
        company: c.company,
        // Personalized opener written by the AI enrichment pass (step 1 only)
        aiMessage: nextStep === 1 ? c.ai_first_message ?? undefined : undefined,
      },
      idempotencyKey: `outbound-${c.id}-${nextStep}`,
      label: template,
    })
    const queued = (r as any).queued === true
    if (queued) sent++
    const suppressed = (r as any).skipped === 'suppressed'
    const gap = STEP_GAP_DAYS[nextStep - 1] ?? 0
    await supabase.from('outbound_contacts').update({
      step: nextStep,
      last_sent_at: now,
      status: suppressed ? 'stopped' : (nextStep >= 3 ? 'contacted' : 'contacted'),
      next_send_at: gap > 0 ? new Date(Date.now() + gap * 24 * 60 * 60 * 1000).toISOString() : now,
      last_error: (r as any).error ?? null,
    }).eq('id', c.id)
  }
  return sent
}

async function processCallReminders() {
  const supabase: any = serverSupabase()
  const now = Date.now()
  // Leads whose call is 23–25 hours away and haven't been reminded yet.
  const from = new Date(now + 23 * 60 * 60 * 1000).toISOString()
  const to = new Date(now + 25 * 60 * 60 * 1000).toISOString()
  const { data: rows } = await supabase
    .from('leads')
    .select('id, full_name, email, booking_token, scheduled_at, reminder_sent_at')
    .not('scheduled_at', 'is', null)
    .gte('scheduled_at', from)
    .lte('scheduled_at', to)
    .is('reminder_sent_at', null)
    .limit(25)
  let sent = 0
  for (const lead of rows ?? []) {
    const callTime = new Date(lead.scheduled_at).toLocaleString('en-US', {
      weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York', timeZoneName: 'short',
    })
    const r = await enqueueTemplateEmail({
      templateName: 'call-reminder',
      recipientEmail: lead.email,
      data: (() => {
        const join = joinSummaryForEmail()
        const rescheduleUrl = lead.booking_token
          ? bookPageUrl(lead.id, lead.booking_token)
          : `${SITE_URL}/call`
        const icsUrl = lead.booking_token ? icsDownloadUrl(lead.id, lead.booking_token) : undefined
        return {
          name: safeGreetingName(lead.full_name, lead.email),
          callTime,
          joinLine: join.line,
          joinHref: join.href,
          icsUrl,
          rescheduleUrl,
        }
      })(),
      idempotencyKey: `call-reminder-${lead.id}`,
      label: 'call-reminder',
    })
    if ((r as any).queued) sent++
    await supabase.from('leads')
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq('id', lead.id)
  }
  return sent
}

// Free-download opt-ins (stored in leads.capital_size) never applied for a program,
// so the "your onboarding call is still unbooked" nudge doesn't fit them.
// Keep in sync with FREE_DOWNLOAD_TIERS in src/lib/email-templates/nurture-shared.ts.
const FREE_DOWNLOAD_TIERS = ['Free Playbook', 'ORB Checklist', 'Prop Firm Checklist', 'Trade Journal']

async function processBookingNudges() {
  const supabase: any = serverSupabase()
  const now = Date.now()
  // Applied 24–72h ago, still no call booked. Dedupe via idempotency key.
  const { data: rows } = await supabase
    .from('leads')
    .select('id, full_name, email, booking_token')
    .is('scheduled_at', null)
    .in('status', ['new', 'contacted'])
    .not('capital_size', 'in', `(${FREE_DOWNLOAD_TIERS.map((t) => `"${t}"`).join(',')})`)
    .lte('created_at', new Date(now - 24 * 3600 * 1000).toISOString())
    .gte('created_at', new Date(now - 72 * 3600 * 1000).toISOString())
    .limit(25)
  let sent = 0
  for (const lead of rows ?? []) {
    const r = await enqueueTemplateEmail({
      templateName: 'booking-nudge',
      recipientEmail: lead.email,
      data: { name: lead.full_name, bookingUrl: `${SITE_URL}/book?lead=${lead.id}&token=${lead.booking_token}` },
      idempotencyKey: `booking-nudge-${lead.id}`,
      label: 'booking-nudge',
    })
    if ((r as any).queued) sent++
  }
  return sent
}

async function topUpSocial() { return 0 }

export const Route = createFileRoute('/api/public/revenue/tick')({
  server: {
    handlers: {
      POST: async () => {
        const settings = await loadSettings(serverSupabase()).catch(() => ({ offsets: DEFAULT_OFFSETS, recoveryMin: DEFAULT_RECOVERY_MIN }))
        const [abandoned, nurture, outbound, reminders, nudges] = await Promise.all([
          processAbandoned(settings.recoveryMin).catch((e) => { console.error('abandoned', e); return 0 }),
          processNurture(settings.offsets).catch((e) => { console.error('nurture', e); return 0 }),
          processOutbound().catch((e) => { console.error('outbound', e); return 0 }),
          processCallReminders().catch((e) => { console.error('call-reminders', e); return 0 }),
          processBookingNudges().catch((e) => { console.error('booking-nudges', e); return 0 }),
        ])
        await topUpSocial()
        return Response.json({ ok: true, abandoned, nurture, outbound, callReminders: reminders, bookingNudges: nudges, at: new Date().toISOString() })
      },
      GET: async () => Response.json({ ok: true }),
    },
  },
})
