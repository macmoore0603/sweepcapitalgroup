import { createFileRoute } from '@tanstack/react-router'
import { safeGreetingName } from '@/lib/email-templates/nurture-shared'
import { z } from 'zod'
import { enqueueTemplateEmail, serverSupabase } from '@/lib/email/send.server'
import {
  BOOKING_NOTIFY_EMAIL,
  CALL_DURATION_MINUTES,
  isJoinConfigured,
  joinSummaryForEmail,
} from '@/lib/call-join'
import {
  bookPageUrl,
  formatEt,
  googleCalendarUrl,
  icsDownloadUrl,
  outlookCalendarUrl,
} from '@/lib/calendar-invite'

const bodySchema = z.object({
  leadId: z.string().uuid(),
  token: z.string().uuid(),
  action: z.enum(['book', 'reschedule', 'cancel']),
  slot: z.string().datetime({ offset: true }).optional(),
})

function slotBoundsOk(start: Date, now = new Date()): boolean {
  if (!(start instanceof Date) || Number.isNaN(start.getTime())) return false
  if (start <= now) return false
  if (start.getTime() > now.getTime() + 60 * 24 * 60 * 60 * 1000) return false
  return true
}

function emailPayload(lead: { id: string; full_name: string | null; email?: string | null; booking_token: string }, start: Date) {
  const join = joinSummaryForEmail()
  const rescheduleUrl = bookPageUrl(lead.id, lead.booking_token)
  const icsUrl = icsDownloadUrl(lead.id, lead.booking_token)
  const details = [join.line, '', `Reschedule or cancel: ${rescheduleUrl}`].join('\n')
  const location = join.href || ''
  return {
    name: safeGreetingName(lead.full_name, lead.email),
    callTime: formatEt(start),
    joinLine: join.line,
    joinHref: join.href,
    icsUrl,
    googleUrl: googleCalendarUrl({ start, details, location }),
    outlookUrl: outlookCalendarUrl({ start, details, location }),
    rescheduleUrl,
  }
}

export const Route = createFileRoute('/api/public/schedule-call')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown
        try {
          body = await request.json()
        } catch {
          return Response.json({ ok: false, error: 'invalid_json' }, { status: 400 })
        }
        const parsed = bodySchema.safeParse(body)
        if (!parsed.success) {
          return Response.json({ ok: false, error: 'invalid_input' }, { status: 400 })
        }
        const { leadId, token, action, slot } = parsed.data

        let supabase: ReturnType<typeof serverSupabase>
        try {
          supabase = serverSupabase()
        } catch {
          return Response.json({ ok: false, error: 'server_config' }, { status: 500 })
        }

        const { data: lead, error: leadErr } = await supabase
          .from('leads')
          .select('id, full_name, email, booking_token, scheduled_at')
          .eq('id', leadId)
          .eq('booking_token', token)
          .maybeSingle()
        if (leadErr || !lead) {
          return Response.json({ ok: false, error: 'not_found' }, { status: 404 })
        }

        const now = new Date()
        let start: Date | null = null

        if (action === 'book' || action === 'reschedule') {
          if (!slot) return Response.json({ ok: false, error: 'invalid_slot' }, { status: 400 })
          start = new Date(slot)
          if (!slotBoundsOk(start, now)) {
            return Response.json({ ok: false, error: 'invalid_slot' }, { status: 400 })
          }
          if (action === 'book' && lead.scheduled_at) {
            return Response.json({ ok: false, error: 'already_booked' }, { status: 409 })
          }
          if (action === 'reschedule') {
            if (lead.scheduled_at && new Date(lead.scheduled_at) <= now) {
              return Response.json({ ok: false, error: 'already_passed' }, { status: 409 })
            }
          }

          // Atomic-enough guard: one UPDATE that refuses the row if any other lead
          // already holds this instant. A unique index (see the accompanying
          // migration file) is still recommended so two concurrent requests cannot
          // slip through.
          let query = supabase
            .from('leads')
            .update({ scheduled_at: start.toISOString() })
            .eq('id', lead.id)
            .eq('booking_token', token)
          if (action === 'book') query = query.is('scheduled_at', null)
          const { data: updated, error: updErr } = await query.select('id').maybeSingle()
          if (updErr) {
            // Unique-index collision (once the migration is applied).
            const msg = (updErr as { message?: string; code?: string }).message ?? ''
            const code = (updErr as { code?: string }).code
            if (code === '23505' || /unique|duplicate/i.test(msg)) {
              return Response.json({ ok: false, error: 'slot_taken' }, { status: 409 })
            }
            console.error('schedule-call update failed', updErr)
            return Response.json({ ok: false, error: 'update_failed' }, { status: 500 })
          }
          if (!updated) {
            return Response.json({ ok: false, error: 'update_failed' }, { status: 409 })
          }

          // Recheck after write. If a second request won the same instant, roll this one back.
          const { data: clash } = await supabase
            .from('leads')
            .select('id')
            .eq('scheduled_at', start.toISOString())
            .neq('id', lead.id)
            .limit(1)
          if (clash && clash.length > 0) {
            await supabase
              .from('leads')
              .update({ scheduled_at: action === 'book' ? null : lead.scheduled_at })
              .eq('id', lead.id)
              .eq('booking_token', token)
            return Response.json({ ok: false, error: 'slot_taken' }, { status: 409 })
          }
        } else {
          if (lead.scheduled_at && new Date(lead.scheduled_at) <= now) {
            return Response.json({ ok: false, error: 'already_passed' }, { status: 409 })
          }
          const { data: updated, error: updErr } = await supabase
            .from('leads')
            .update({ scheduled_at: null })
            .eq('id', lead.id)
            .eq('booking_token', token)
            .select('id')
            .maybeSingle()
          if (updErr || !updated) {
            return Response.json({ ok: false, error: 'update_failed' }, { status: 409 })
          }
        }

        if (action !== 'cancel') {
          await supabase
            .from('nurture_state')
            .update({ stopped: true })
            .eq('lead_id', lead.id)
            .eq('stopped', false)
        }

        if ((action === 'book' || action === 'reschedule') && start && lead.email) {
          const data = emailPayload(lead, start)
          await enqueueTemplateEmail({
            templateName: 'booking-confirmation',
            recipientEmail: lead.email,
            data,
            idempotencyKey: `booking-confirmation-${lead.id}-${start.toISOString()}`,
            label: 'booking-confirmation',
          }).catch((e) => console.error('booking-confirmation enqueue', e))

          const join = joinSummaryForEmail()
          const flag = isJoinConfigured()
            ? ''
            : '\nWARNING: CALL_JOIN.method is still unset in src/lib/call-join.ts. The booker got the time and a calendar file, but no Meet link or phone instruction.'
          await enqueueTemplateEmail({
            templateName: 'ops-note',
            recipientEmail: BOOKING_NOTIFY_EMAIL,
            data: {
              name: 'Mac',
              customMessage:
                `A 15-minute call was ${action === 'book' ? 'booked' : 'rescheduled'}.\n` +
                `When: ${formatEt(start)} (${CALL_DURATION_MINUTES} min)\n` +
                `Join: ${join.line}\n` +
                `Reschedule link is in the booker's confirmation email.` +
                flag,
            },
            idempotencyKey: `booking-ops-${lead.id}-${start.toISOString()}`,
            label: 'booking-ops-note',
          }).catch((e) => console.error('booking-ops-note enqueue', e))
        }

        return Response.json({
          ok: true,
          scheduled_at: start ? start.toISOString() : null,
          join_configured: isJoinConfigured(),
        })
      },
    },
  },
})
