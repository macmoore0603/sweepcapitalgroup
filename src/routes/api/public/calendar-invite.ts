import { createFileRoute } from '@tanstack/react-router'
import { serverSupabase } from '@/lib/email/send.server'
import { bookPageUrl, buildIcs } from '@/lib/calendar-invite'
import { joinSummaryForEmail } from '@/lib/call-join'

export const Route = createFileRoute('/api/public/calendar-invite')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const leadId = url.searchParams.get('lead') ?? ''
        const token = url.searchParams.get('token') ?? ''
        const uuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        if (!uuid.test(leadId) || !uuid.test(token)) {
          return new Response('Not found', { status: 404 })
        }
        let supabase: ReturnType<typeof serverSupabase>
        try {
          supabase = serverSupabase()
        } catch {
          return new Response('Server error', { status: 500 })
        }
        const { data: lead } = await supabase
          .from('leads')
          .select('id, booking_token, scheduled_at')
          .eq('id', leadId)
          .eq('booking_token', token)
          .maybeSingle()
        if (!lead?.scheduled_at) return new Response('Not found', { status: 404 })
        const start = new Date(lead.scheduled_at)
        const ics = buildIcs({
          leadId: lead.id,
          start,
          rescheduleUrl: bookPageUrl(lead.id, lead.booking_token),
          joinLine: joinSummaryForEmail().line,
        })
        return new Response(ics, {
          status: 200,
          headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': 'attachment; filename="sweep-capital-call.ics"',
            'Cache-Control': 'no-store',
          },
        })
      },
    },
  },
})
