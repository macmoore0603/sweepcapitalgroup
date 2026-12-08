import { Body, Button, Container, Head, Heading, Html, Link, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  callTime?: string
  joinLine?: string
  joinHref?: string
  icsUrl?: string
  googleUrl?: string
  outlookUrl?: string
  rescheduleUrl?: string
}

const RISK =
  'Educational content only, not financial advice. Futures trading involves substantial risk of loss, you can lose more than your initial deposit, and it is not suitable for every investor. Past performance does not guarantee future results.'

const Email = ({
  name,
  callTime,
  joinLine,
  joinHref,
  icsUrl,
  googleUrl,
  outlookUrl,
  rescheduleUrl,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your 15-minute call is booked{callTime ? ` — ${callTime}` : ''}.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, you're booked.` : "You're booked."}</Heading>
        <Text style={text}>
          Your free 15-minute call with Sweep Capital Group is confirmed
          {callTime ? ` for ${callTime}` : ''}. That time is in US Eastern Time; when you add it to
          your calendar, the event will show in your local time. There is no obligation, and no
          results are promised.
        </Text>
        {joinLine ? <Text style={text}>{joinLine}</Text> : null}
        {joinHref ? (
          <Section style={{ textAlign: 'center' as const, margin: '24px 0' }}>
            <Button href={joinHref} style={btn}>Join the call</Button>
          </Section>
        ) : null}
        {icsUrl ? (
          <Text style={text}>
            Add this to your calendar:{' '}
            <Link href={icsUrl} style={link}>Download the calendar invite (.ics)</Link>
            {googleUrl ? (
              <>
                {' '}
                · <Link href={googleUrl} style={link}>Google Calendar</Link>
              </>
            ) : null}
            {outlookUrl ? (
              <>
                {' '}
                · <Link href={outlookUrl} style={link}>Outlook</Link>
              </>
            ) : null}
            .
          </Text>
        ) : null}
        {rescheduleUrl ? (
          <Text style={text}>
            Need a different time? <Link href={rescheduleUrl} style={link}>Reschedule or cancel</Link>.
          </Text>
        ) : null}
        <Text style={small}>{RISK}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    data?.callTime
      ? `Your 15-minute call is booked — ${data.callTime}`
      : 'Your 15-minute call is booked',
  displayName: 'Call · Booking confirmation',
  previewData: {
    name: 'Sam',
    callTime: 'Monday, December 7, 2026 at 2:00 PM EST',
    joinLine: 'Join with Google Meet: https://meet.google.com/abc-defg-hij',
    joinHref: 'https://meet.google.com/abc-defg-hij',
    icsUrl: 'https://sweepcapitalgroup.com/api/public/calendar-invite?lead=preview&token=preview',
    googleUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE',
    outlookUrl: 'https://outlook.live.com/calendar/0/deeplink/compose',
    rescheduleUrl: 'https://sweepcapitalgroup.com/book',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const link = { color: '#8a6a22' }
const btn = {
  backgroundColor: '#c9a55c',
  color: '#0a0a0a',
  padding: '12px 24px',
  borderRadius: '4px',
  textDecoration: 'none',
  fontWeight: 700,
}
