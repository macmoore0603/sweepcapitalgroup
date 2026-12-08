/**
 * How booked /call leads join the 15-minute conversation.
 *
 * GATE: Mac must set `method` to 'meet' or 'phone' and fill the matching field
 * before this ships. Leave `method: 'unset'` and the confirmation email will not
 * invent a Meet link or a phone number.
 *
 * - 'meet': one standing Google Meet URL (created once in Mac's Google account).
 *   Anyone with the URL can join, so it goes only in the confirmation email, not
 *   on a public page. Unique-per-booking links need the Calendar API (option B).
 * - 'phone': Mac calls the booker. Set `phone` only if he wants that number in
 *   the email; leave it empty to say "Mac will call you at the time you picked."
 */
export type CallJoinMethod = 'meet' | 'phone' | 'unset'

export const CALL_DURATION_MINUTES = 15

/** Same admin address already used by src/routes/api/public/reports/daily.ts. */
export const BOOKING_NOTIFY_EMAIL = 'macmoore@lexusnexuscapital.com'

/** Public contact on /terms and /privacy — used as the ICS ORGANIZER, not a new address. */
export const ICS_ORGANIZER_EMAIL = 'mac@sweepcapitalgroup.com'

export const CALL_JOIN: {
  method: CallJoinMethod
  meetUrl: string
  phone: string
} = {
  method: 'meet',
  meetUrl: 'https://meet.google.com/kwe-adun-ngt',
  phone: '',
}

const MEET_RE = /^https:\/\/meet\.google\.com\/[A-Za-z0-9/_-]{3,64}$/

export function isJoinConfigured(): boolean {
  if (CALL_JOIN.method === 'meet') return MEET_RE.test(CALL_JOIN.meetUrl.trim())
  if (CALL_JOIN.method === 'phone') return true
  return false
}

export function joinLocation(): string {
  if (CALL_JOIN.method === 'meet' && isJoinConfigured()) return CALL_JOIN.meetUrl.trim()
  if (CALL_JOIN.method === 'phone' && CALL_JOIN.phone.trim()) return CALL_JOIN.phone.trim()
  if (CALL_JOIN.method === 'phone') return 'Mac will call you'
  return ''
}

export function joinSummaryForEmail(): { kind: CallJoinMethod; line: string; href?: string } {
  if (CALL_JOIN.method === 'meet' && isJoinConfigured()) {
    const href = CALL_JOIN.meetUrl.trim()
    return { kind: 'meet', line: `Join with Google Meet: ${href}`, href }
  }
  if (CALL_JOIN.method === 'phone' && CALL_JOIN.phone.trim()) {
    return { kind: 'phone', line: `Mac will call you. If you need to reach us, the number is ${CALL_JOIN.phone.trim()}.` }
  }
  if (CALL_JOIN.method === 'phone') {
    return { kind: 'phone', line: 'Mac will call you at the time you picked. You do not need a meeting link.' }
  }
  return { kind: 'unset', line: 'We will confirm how to join before the call.' }
}
