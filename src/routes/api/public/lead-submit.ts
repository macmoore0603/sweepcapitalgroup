import { createFileRoute } from '@tanstack/react-router'
import { createClient } from '@supabase/supabase-js'
import { render } from '@react-email/components'
import { createElement } from 'react'
import { z } from 'zod'
import { TEMPLATES } from '@/lib/email-templates/registry'

const SITE_NAME = 'Sweep Capital Group'
// Must match a sender domain verified in Lovable Email for this project. The old
// notify.sweepcapitalgroup.com has no DNS records, so Lovable answered every send with
// 403 no_matching_sender. notify.lexusnexuscapital.com is the same domain src/lib/email/send.server.ts
// uses, and sends through it succeed (booking-nudge / daily-agent-report rows with status 'sent').
const SENDER_DOMAIN = 'notify.lexusnexuscapital.com'
const FROM_DOMAIN = 'notify.lexusnexuscapital.com'

/** Free downloads get a delivery email with the asset links, not the "book an onboarding call" email. */
function templateForSource(source: string | undefined): string {
  if (source === 'edge-checklist' || source === 'checklist') return 'magnet-delivery'
  if (source && source.startsWith('playbook')) return 'playbook-guide'
  return 'lead-confirmation'
}

const optionalStr = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v && v.length > 0 ? v : undefined))

const submitSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: optionalStr(40),
  tier: z.string().trim().min(1).max(120),
  notes: z.string().trim().max(2000).optional(),
  utm_source: optionalStr(255),
  utm_medium: optionalStr(255),
  utm_campaign: optionalStr(255),
  utm_term: optionalStr(255),
  utm_content: optionalStr(255),
  referrer: optionalStr(2048),
  landing_page: optionalStr(2048),
  source: optionalStr(40),
  ref: optionalStr(40),
})

type LeadPayload = z.infer<typeof submitSchema>

function generateReferralCode(name: string): string {
  const clean = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)
  const suffix = Math.random().toString(36).slice(2, 6)
  return `${clean || 'trader'}${suffix}`
}

function generateToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** POST the lead to the free Google Sheet backup. No-ops if env vars are missing. Never logs the secret. */
async function backupLead(payload: LeadPayload & { supabase_ok: boolean }): Promise<boolean> {
  const url = process.env.LEADS_BACKUP_URL
  const secret = process.env.LEADS_BACKUP_SECRET
  if (!url || !secret) return false
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        full_name: payload.full_name,
        email: payload.email,
        phone: payload.phone ?? '',
        tier: payload.tier,
        source: payload.source ?? '',
        utm_source: payload.utm_source ?? '',
        utm_medium: payload.utm_medium ?? '',
        utm_campaign: payload.utm_campaign ?? '',
        utm_content: payload.utm_content ?? '',
        referrer: payload.referrer ?? '',
        landing_page: payload.landing_page ?? '',
        ref: payload.ref ?? '',
        supabase_ok: payload.supabase_ok,
        secret,
      }),
    })
    if (!res.ok) return false
    const json = (await res.json().catch(() => null)) as { ok?: boolean } | null
    return json?.ok === true
  } catch {
    console.error('Lead backup failed')
    return false
  }
}

export const Route = createFileRoute('/api/public/lead-submit')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Invalid JSON' }, { status: 400 })
        }
        const parsed = submitSchema.safeParse(body)
        if (!parsed.success) {
          return Response.json(
            { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
            { status: 400 },
          )
        }
        const {
          full_name, email, tier, notes,
          utm_source, utm_medium, utm_campaign, utm_term, utm_content,
          referrer, landing_page, source, ref,
        } = parsed.data
        const normalizedEmail = email.toLowerCase()

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        let insertedLead: { id: string; booking_token: string; referral_code: string } | null = null
        let insertError: unknown = null

        if (!supabaseUrl || !supabaseServiceKey) {
          insertError = new Error('Server configuration error')
          console.error('Lead insert skipped: missing Supabase config')
        } else {
          const supabase: any = createClient(supabaseUrl, supabaseServiceKey)
          try {
            // 1. Build a unique referral code
            let referralCode = generateReferralCode(full_name)
            for (let i = 0; i < 5; i++) {
              const { data: existing } = await supabase
                .from('leads')
                .select('referral_code')
                .eq('referral_code', referralCode)
                .maybeSingle()
              if (!existing) break
              referralCode = generateReferralCode(`${full_name}${i}`)
            }

            // 2. Insert the lead and capture id + booking token + referral code
            const result = await supabase
              .from('leads')
              .insert({
                full_name,
                email,
                capital_size: tier,
                notes: notes ?? null,
                utm_source: utm_source ?? null,
                utm_medium: utm_medium ?? null,
                utm_campaign: utm_campaign ?? null,
                utm_term: utm_term ?? null,
                utm_content: utm_content ?? null,
                referrer: referrer ?? null,
                landing_page: landing_page ?? null,
                referral_code: referralCode,
                referred_by: ref ?? null,
              })
              .select('id, booking_token, referral_code')
              .single()
            insertedLead = result.data ?? null
            insertError = result.error
          } catch (err) {
            insertError = err
          }
        }

        // Always attempt the Sheet backup (no-ops if LEADS_BACKUP_URL / SECRET are unset).
        const backupOk = await backupLead({ ...parsed.data, supabase_ok: Boolean(insertedLead) && !insertError })

        if (insertError || !insertedLead) {
          console.error('Lead insert failed', { error: insertError })
          if (backupOk) {
            return Response.json({ success: true, email_sent: false, backed_up: true })
          }
          return Response.json({ error: 'Submission failed' }, { status: 500 })
        }

        const supabase: any = createClient(supabaseUrl!, supabaseServiceKey!)

        // Derive an absolute booking URL from the incoming request origin.
        const requestUrl = new URL(request.url)
        const origin = `${requestUrl.protocol}//${requestUrl.host}`
        const bookingUrl = `${origin}/book?lead=${encodeURIComponent(insertedLead.id)}&token=${encodeURIComponent(insertedLead.booking_token)}`

        // 2. Check suppression — silently skip email if suppressed (still success for the form)
        const { data: suppressed } = await supabase
          .from('suppressed_emails')
          .select('id')
          .eq('email', normalizedEmail)
          .maybeSingle()

        if (suppressed) {
          return Response.json({ success: true, email_sent: false, lead_id: insertedLead.id, booking_token: insertedLead.booking_token })
        }

        // 3. Get or create unsubscribe token
        let unsubscribeToken: string
        const { data: existing } = await supabase
          .from('email_unsubscribe_tokens')
          .select('token, used_at')
          .eq('email', normalizedEmail)
          .maybeSingle()

        if (existing && !existing.used_at) {
          unsubscribeToken = existing.token
        } else {
          unsubscribeToken = generateToken()
          await supabase
            .from('email_unsubscribe_tokens')
            .upsert(
              { token: unsubscribeToken, email: normalizedEmail },
              { onConflict: 'email', ignoreDuplicates: true },
            )
          const { data: stored } = await supabase
            .from('email_unsubscribe_tokens')
            .select('token')
            .eq('email', normalizedEmail)
            .maybeSingle()
          if (stored?.token) unsubscribeToken = stored.token
        }

        // 4. Render template (lead magnet opt-ins get the playbook email)
        const templateName = templateForSource(source)
        const template = TEMPLATES[templateName]
        if (!template) {
          return Response.json({ success: true, email_sent: false, lead_id: insertedLead.id, booking_token: insertedLead.booking_token })
        }
        const referralUrl = `${origin}/ref/${insertedLead.referral_code}`
        const data = { name: full_name, tier, bookingUrl, siteUrl: origin, referralUrl, magnet: source }
        const element = createElement(template.component, data)
        const html = await render(element)
        const plainText = await render(element, { plainText: true })
        const subject =
          typeof template.subject === 'function' ? template.subject(data) : template.subject


        const messageId = crypto.randomUUID()

        // 5. Log pending + enqueue
        await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: templateName,
          recipient_email: email,
          status: 'pending',
        })

        const { error: enqueueError } = await supabase.rpc('enqueue_email', {
          queue_name: 'transactional_emails',
          payload: {
            message_id: messageId,
            to: email,
            from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
            sender_domain: SENDER_DOMAIN,
            subject,
            html,
            text: plainText,
            purpose: 'transactional',
            label: templateName,
            idempotency_key: `lead-${messageId}`,
            unsubscribe_token: unsubscribeToken,
            queued_at: new Date().toISOString(),
          },
        })

        if (enqueueError) {
          console.error('Enqueue failed', { error: enqueueError })
          await supabase.from('email_send_log').insert({
            message_id: messageId,
            template_name: templateName,
            recipient_email: email,
            status: 'failed',
            error_message: 'Failed to enqueue email',
          })
          return Response.json({ success: true, email_sent: false, lead_id: insertedLead.id, booking_token: insertedLead.booking_token, referral_code: insertedLead.referral_code })
        }

        // 6. Seed nurture drip (first follow-up in 3 days). nurture_state's only unique key is lead_id
        // (nurture_state_lead_id_key), so key on that, and skip emails already enrolled so a repeat
        // sign-up doesn't double the drip. supabase-js returns errors instead of throwing: log them.
        try {
          const { data: enrolled, error: lookupError } = await supabase
            .from('nurture_state')
            .select('id')
            .eq('email', normalizedEmail)
            .limit(1)
          if (lookupError) console.error('Nurture lookup failed', { error: lookupError })
          if (!lookupError && (!enrolled || enrolled.length === 0)) {
            const { error: nurtureError } = await supabase.from('nurture_state').upsert({
              lead_id: insertedLead.id,
              email: normalizedEmail,
              name: full_name,
              tier,
              step: 0,
              next_send_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
            }, { onConflict: 'lead_id' })
            if (nurtureError) console.error('Nurture seed failed', { error: nurtureError })
          }
        } catch (e) { console.error('Nurture seed threw', e) }

        return Response.json({
          success: true,
          email_sent: true,
          lead_id: insertedLead.id,
          booking_token: insertedLead.booking_token,
          referral_code: insertedLead.referral_code,
        })
      },
    },
  },
})
