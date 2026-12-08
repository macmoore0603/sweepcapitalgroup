import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { RISK_LINE, isFreeDownloadTier } from './nurture-shared'

interface Props { name?: string; siteUrl?: string; tier?: string; bookingUrl?: string }

// Free-download variant. Does not use `name` (free opt-ins store the email prefix as the name) and
// does not state a price or use enrollment language: these leads downloaded a resource, not applied.
const FreeEmail = ({ siteUrl, bookingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Three common sticking points for newer futures traders, and a written routine for each.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Three common sticking points.</Heading>
        <Text style={text}>
          A week in, here are three places newer futures traders commonly get stuck:
        </Text>
        <Text style={text}>
          1. Sizing by feel instead of by the stop distance.
        </Text>
        <Text style={text}>
          2. Taking a second or third trade after the plan said you were done.
        </Text>
        <Text style={text}>
          3. Changing the rules mid-session because the last trade hurt.
        </Text>
        <Text style={text}>
          Each one is a process problem, and a short written routine helps with all three: size
          from the stop, set a trade limit before the session starts, and write down any rule
          change after the session instead of during it.
        </Text>
        <Text style={text}>
          If you would like a second set of eyes on your own routine, the 15-minute call is free
          and there is no obligation. This is education, not signals, and no results are promised.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={bookingUrl ?? `${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Want the sizing math first? Read <a href={`${siteUrl}/learn/futures-trading-risk-management-beginners`} style={{ color: '#8a6a22' }}>Futures trading for beginners: risk management first</a>.
          </Text>
        ) : null}
        <Text style={text}>Not interested? Use the unsubscribe link below and we will stop.</Text>
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, siteUrl, bookingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>A quick check-in, with no pressure.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, a quick check-in.` : 'A quick check-in.'}</Heading>
        <Text style={text}>
          It has been about a week since you asked about Sweep Capital Group. If you still have
          questions about which option fits, the free 15-minute call is the easiest way to get
          straight answers. No pressure, and "neither, not yet" is a fine outcome.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={bookingUrl ?? `${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Not ready to talk? The free <a href={`${siteUrl}/playbook`} style={{ color: '#8a6a22' }}>Session Sweep Playbook</a> writes out the full framework (Session Sweep, the 5–15 Gap, Power of 3).
          </Text>
        ) : null}
        <Text style={text}>
          If the timing isn't right, use the unsubscribe link below and we'll stop.
        </Text>
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const Email = (props: Props) => (isFreeDownloadTier(props.tier) ? <FreeEmail {...props} /> : <ApplicantEmail {...props} />)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    isFreeDownloadTier(data?.tier) ? 'Three places newer futures traders get stuck' : 'A quick check-in from Sweep Capital Group',
  displayName: 'Nurture · Day 7',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', tier: 'Free Playbook' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
