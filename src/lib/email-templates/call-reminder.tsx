import { Body, Button, Container, Head, Heading, Html, Link, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  callTime?: string
  joinLine?: string
  joinHref?: string
  icsUrl?: string
  rescheduleUrl?: string
}

const Email = ({ name, callTime, joinLine, joinHref, icsUrl, rescheduleUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your call with Sweep Capital Group is tomorrow.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, your call is tomorrow.` : 'Your call is tomorrow.'}</Heading>
        <Text style={text}>
          You\'re booked for a free 15-minute call with Sweep Capital Group
          {callTime ? ` at ${callTime}` : ''}. That time is in US Eastern Time. Come with your
          questions — we\'ll talk about where you are with futures. No results are promised, and
          there is no obligation.
        </Text>
        {joinLine ? <Text style={text}>{joinLine}</Text> : null}
        {joinHref ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={joinHref} style={btn}>Join the call</Button>
          </Section>
        ) : null}
        {icsUrl ? (
          <Text style={text}>
            Need the calendar invite again? <Link href={icsUrl} style={link}>Download the .ics file</Link>.
          </Text>
        ) : null}
        <Text style={text}>
          If the time no longer works, grab a new slot below — it takes ten seconds.
        </Text>
        {rescheduleUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={rescheduleUrl} style={btn}>Reschedule my call</Button>
          </Section>
        ) : null}
        <Text style={small}>Educational content. Not financial advice. Futures trading involves substantial risk of loss.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Reminder: your call is tomorrow',
  displayName: 'Call Reminder · 24h',
  previewData: {
    name: 'Sam',
    callTime: 'Tuesday at 2:00 PM ET',
    joinLine: 'Mac will call you at the time you picked.',
    rescheduleUrl: 'https://sweepcapitalgroup.com/book',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const link = { color: '#8a6a22' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
