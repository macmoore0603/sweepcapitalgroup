import { CALL_DURATION_MINUTES, ICS_ORGANIZER_EMAIL, joinLocation } from './call-join'

const SITE = 'https://sweepcapitalgroup.com'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** ICS / Google Calendar UTC timestamp: 20261207T150000Z */
export function formatUtcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  )
}

export function formatEt(d: Date): string {
  return d.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
    timeZoneName: 'short',
  })
}

function foldIcs(line: string): string {
  // RFC 5545: fold at 75 octets. ASCII-only content here, so chars == bytes.
  if (line.length <= 75) return line
  const parts: string[] = []
  let rest = line
  parts.push(rest.slice(0, 75))
  rest = rest.slice(75)
  while (rest.length) {
    parts.push(' ' + rest.slice(0, 74))
    rest = rest.slice(74)
  }
  return parts.join('\r\n')
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

export function addMinutes(d: Date, minutes: number): Date {
  return new Date(d.getTime() + minutes * 60 * 1000)
}

export function buildIcs(opts: {
  leadId: string
  start: Date
  rescheduleUrl: string
  joinLine: string
  method?: 'PUBLISH' | 'CANCEL'
}): string {
  const start = opts.start
  const end = addMinutes(start, CALL_DURATION_MINUTES)
  const uid = `call-${opts.leadId}@sweepcapitalgroup.com`
  const location = joinLocation()
  const desc = [
    'Free 15-minute call with Sweep Capital Group.',
    opts.joinLine,
    '',
    `Reschedule or cancel: ${opts.rescheduleUrl}`,
    '',
    'Educational content only, not financial advice. Futures trading involves substantial risk of loss.',
  ].join('\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'PRODID:-//Sweep Capital Group//Call//EN',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    `METHOD:${opts.method ?? 'PUBLISH'}`,
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUtcStamp(new Date())}`,
    `DTSTART:${formatUtcStamp(start)}`,
    `DTEND:${formatUtcStamp(end)}`,
    `SUMMARY:${icsEscape('Sweep Capital Group — 15-minute call')}`,
    `DESCRIPTION:${icsEscape(desc)}`,
    location ? `LOCATION:${icsEscape(location)}` : null,
    `ORGANIZER;CN=Sweep Capital Group:mailto:${ICS_ORGANIZER_EMAIL}`,
    `URL:${opts.rescheduleUrl}`,
    opts.method === 'CANCEL' ? 'STATUS:CANCELLED' : 'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter((l): l is string => l !== null)
  return lines.map(foldIcs).join('\r\n') + '\r\n'
}

export function googleCalendarUrl(opts: { start: Date; details: string; location: string }): string {
  const end = addMinutes(opts.start, CALL_DURATION_MINUTES)
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Sweep Capital Group — 15-minute call',
    details: opts.details,
    location: opts.location,
  })
  // Google's dates param is START/END; keep the slash unencoded.
  return `https://calendar.google.com/calendar/render?${q.toString()}&dates=${formatUtcStamp(opts.start)}/${formatUtcStamp(end)}`
}

export function outlookCalendarUrl(opts: { start: Date; details: string; location: string }): string {
  const end = addMinutes(opts.start, CALL_DURATION_MINUTES)
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: 'Sweep Capital Group — 15-minute call',
    startdt: opts.start.toISOString(),
    enddt: end.toISOString(),
    body: opts.details,
    location: opts.location,
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`
}

export function icsDownloadUrl(leadId: string, token: string): string {
  const q = new URLSearchParams({ lead: leadId, token })
  return `${SITE}/api/public/calendar-invite?${q.toString()}`
}

export function bookPageUrl(leadId: string, token: string): string {
  const q = new URLSearchParams({ lead: leadId, token })
  return `${SITE}/book?${q.toString()}`
}
