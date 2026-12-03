import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { RISK_LINE, isFreeDownloadTier } from './nurture-shared'

interface Props { name?: string; siteUrl?: string; tier?: string }

const FreeEmail = ({ name, siteUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>One habit to set before your next session: write the stop first.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, a quick habit.` : 'A quick habit.'}</Heading>
        <Text style={text}>
          A few days ago you grabbed one of our free resources. Here is the one habit that makes any
          of them work: decide your risk before you look for an entry.
        </Text>
        <Text style={text}>
          Before your next session, write down three numbers: the most you will lose today, the
          most you will risk on one trade, and the price where your idea is wrong. If you can't
          fill in all three, that session is a no-trade session. It is a simple rule, and it is the
          part most new traders skip.
        </Text>
        <Text style={text}>
          If you want to talk it through, the 15-minute call is free. No pitch deck, no pressure:
          we look at how you trade today and point you to the right free material or program.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={`${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Prefer to read first? <a href={`${siteUrl}/learn/futures-trading-risk-management-beginners`} style={{ color: '#8a6a22' }}>Risk management for beginners</a>.
          </Text>
        ) : null}
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, siteUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>The one thing separating consistent traders from everyone else.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, quick note.` : 'Quick note.'}</Heading>
        <Text style={text}>
          Most traders lose because they trade every idea. Our members focus on three setups —
          Session Sweep, the 5–15 Gap, and the Power of 3 — and nothing else. A written process, and the discipline to follow it, is what we teach — not a promise of results.
        </Text>
        <Text style={text}>
          The full framework is inside our mentorship. If you were on the fence, this is your reminder.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={siteUrl} style={btn}>See the tiers</Button>
          </Section>
        ) : null}
        <Text style={small}>Educational content. Not financial advice.</Text>
      </Container>
    </Body>
  </Html>
)

const Email = (props: Props) => (isFreeDownloadTier(props.tier) ? <FreeEmail {...props} /> : <ApplicantEmail {...props} />)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    isFreeDownloadTier(data?.tier) ? 'The one habit to set before your next session' : 'The one thing separating consistent traders',
  displayName: 'Nurture · Day 3',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', tier: 'Free Playbook' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
