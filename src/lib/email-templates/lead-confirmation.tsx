import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

const SITE_NAME = 'Sweep Capital Group'
// Must match the tier string /call sends to lead-submit (src/routes/call.tsx).
export const FREE_CALL_TIER = 'Free 15-min call'
const RISK_LINE =
  'Educational content only, not financial advice. Futures trading involves substantial risk of loss, you can lose more than your initial deposit, and it is not suitable for every investor. Past performance does not guarantee future results.'

interface LeadConfirmationProps {
  name?: string
  tier?: string
  bookingUrl?: string
  referralUrl?: string
}

/** /call leads asked for a free, no-obligation call. No payment or enrollment language. */
const FreeCallEmail = ({ name, bookingUrl }: LeadConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your free 15-minute call: pick a time that works.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {name ? `Thanks, ${name}.` : 'Thanks for asking about a call.'}
        </Heading>
        <Text style={text}>
          You asked for a call with {SITE_NAME}. It's 15 minutes, it's free, and there's no
          obligation. We'll talk about where you are with futures and whether The Course or
          Course + Coaching makes sense, if either does. No results are promised.
        </Text>
        <Text style={text}>
          If you already picked a time on the booking page, you're set. If not, use the link
          below. It's personal to you, so there's no login.
        </Text>

        {bookingUrl ? (
          <Section style={ctaSection}>
            <Text style={ctaLabel}>Free call</Text>
            <Heading as="h2" style={ctaHeading}>
              Pick a time
            </Heading>
            <Button href={bookingUrl} style={button}>
              Pick a time →
            </Button>
            <Text style={smallMuted}>
              Or paste this link into your browser:
              <br />
              {bookingUrl}
            </Text>
          </Section>
        ) : null}

        <Text style={footer}>
          Bring any questions to the call. This address does not receive replies.
          <br />— The {SITE_NAME} Team
        </Text>
        <Text style={smallMuted}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, tier, bookingUrl, referralUrl }: LeadConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Pick a time for your onboarding call — takes 30 seconds.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {name ? `Thanks, ${name}.` : 'Thanks for reaching out.'}
        </Heading>
        <Text style={text}>
          We received your inquiry at {SITE_NAME}. Before we can confirm details and
          arrange payment, please book a 15-minute onboarding call so we can review
          your goals and walk you through the program.
        </Text>

        {tier ? (
          <Section style={card}>
            <Text style={cardLabel}>Selected option</Text>
            <Text style={cardValue}>{tier}</Text>
          </Section>
        ) : null}

        {bookingUrl ? (
          <Section style={ctaSection}>
            <Text style={ctaLabel}>Next step</Text>
            <Heading as="h2" style={ctaHeading}>
              Schedule your onboarding call
            </Heading>
            <Text style={text}>
              Pick a slot that works for you — your link is personal, no login needed.
            </Text>
            <Button href={bookingUrl} style={button}>
              Pick a time →
            </Button>
            <Text style={smallMuted}>
              Or paste this link into your browser:
              <br />
              {bookingUrl}
            </Text>
          </Section>
        ) : null}

        <Heading as="h2" style={h2}>What happens next</Heading>
        <Text style={text}>
          1. You book your onboarding call using the link above.
        </Text>
        <Text style={text}>
          2. On the call we confirm fit, answer your questions, and walk through the
          program structure.
        </Text>
        <Text style={text}>
          3. After the call, you'll receive a secure payment link. Once payment clears
          you get immediate access to course materials and your first 1-on-1 session.
        </Text>

        {referralUrl ? (
          <Section style={referralSection}>
            <Text style={cardLabel}>Share the framework</Text>
            <Text style={text}>
              Know another trader who would benefit from the Session Sweep Playbook? Send them your personal link:
            </Text>
            <Link href={referralUrl} style={referralLink}>{referralUrl}</Link>
          </Section>
        ) : null}

        <Text style={footer}>
          Bring any questions to the call. This address does not receive replies.
          <br />— The {SITE_NAME} Team
        </Text>
        <Text style={smallMuted}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const LeadConfirmationEmail = (props: LeadConfirmationProps) =>
  props.tier === FREE_CALL_TIER ? <FreeCallEmail {...props} /> : <ApplicantEmail {...props} />

export const template = {
  component: LeadConfirmationEmail,
  subject: (data: Record<string, any>) =>
    data?.tier === FREE_CALL_TIER
      ? 'Your free 15-minute call: pick a time'
      : data?.tier
        ? `Book your onboarding call — ${data.tier}`
        : 'Book your onboarding call',
  displayName: 'Lead confirmation',
  previewData: {
    name: 'Jane Doe',
    tier: 'Course + Coaching — $1,500',
    bookingUrl: 'https://sweepcapitalgroup.com/book?lead=preview&token=preview',
    referralUrl: 'https://sweepcapitalgroup.com/ref/janedoe7a2b',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '32px 28px', maxWidth: '560px' }
const h1 = {
  fontSize: '24px',
  fontWeight: 'bold' as const,
  color: '#0a0a0a',
  margin: '0 0 16px',
  letterSpacing: '-0.01em',
}
const h2 = {
  fontSize: '14px',
  fontWeight: 'bold' as const,
  color: '#0a0a0a',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.08em',
  margin: '28px 0 12px',
}
const text = {
  fontSize: '14px',
  color: '#3a3a3a',
  lineHeight: '1.6',
  margin: '0 0 12px',
}
const card = {
  border: '1px solid #e5e5e5',
  padding: '16px 20px',
  margin: '20px 0 8px',
}
const cardLabel = {
  fontSize: '11px',
  color: '#888',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
  margin: '0 0 4px',
}
const cardValue = {
  fontSize: '16px',
  fontWeight: 'bold' as const,
  color: '#0a0a0a',
  margin: 0,
}
const ctaSection = {
  border: '1px solid #0a0a0a',
  padding: '24px 22px',
  margin: '24px 0 8px',
  backgroundColor: '#fafafa',
}
const ctaLabel = {
  fontSize: '11px',
  color: '#0a0a0a',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.12em',
  margin: '0 0 6px',
  fontWeight: 'bold' as const,
}
const ctaHeading = {
  fontSize: '18px',
  fontWeight: 'bold' as const,
  color: '#0a0a0a',
  margin: '0 0 10px',
}
const button = {
  backgroundColor: '#0a0a0a',
  color: '#ffffff',
  fontSize: '13px',
  fontWeight: 'bold' as const,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
  padding: '14px 24px',
  textDecoration: 'none',
  display: 'inline-block',
  margin: '8px 0 16px',
}
const smallMuted = {
  fontSize: '11px',
  color: '#888',
  lineHeight: '1.5',
  margin: '0',
  wordBreak: 'break-all' as const,
}
const footer = {
  fontSize: '12px',
  color: '#888',
  margin: '32px 0 0',
  lineHeight: '1.6',
}
const referralSection = {
  border: '1px dashed #c8a24a',
  padding: '18px 20px',
  margin: '24px 0 8px',
  backgroundColor: '#faf8f2',
}
const referralLink = {
  color: '#8a6d2f',
  fontSize: '13px',
  wordBreak: 'break-all' as const,
}
