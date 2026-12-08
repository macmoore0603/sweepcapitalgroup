import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { RISK_LINE, isFreeDownloadTier } from './nurture-shared'

interface Props { name?: string; siteUrl?: string; tier?: string; bookingUrl?: string }

// Free-download variant. Does not use `name`: free opt-ins store the email prefix as the name.
const FreeEmail = ({ siteUrl, bookingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>One habit to set before your next session: write the stop first.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>A quick habit.</Heading>
        <Text style={text}>
          A few days ago you grabbed one of our free resources. Here is one habit that makes any of
          them easier to use: decide your risk before you look for an entry.
        </Text>
        <Text style={text}>
          Before your next session, write down three numbers: the most you will lose today, the
          most you will risk on one trade, and the price where your idea is wrong. If you can't
          fill in all three, treat it as a no-trade session. It is a simple rule that is easy to
          skip.
        </Text>
        <Text style={text}>
          If you want to talk it through, the 15-minute call is free and there is no obligation.
          We will look at where you are with futures and answer questions about the playbook, the
          checklists, or the programs.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={bookingUrl ?? `${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Prefer to read first? <a href={`${siteUrl}/learn/futures-trading-risk-management-beginners`} style={{ color: '#8a6a22' }}>Risk management for beginners</a>.
          </Text>
        ) : null}
        <Text style={text}>You can unsubscribe with the link below at any time.</Text>
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, siteUrl, bookingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>What the mentorship covers, and a free 15-minute call if you want to talk it through.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, quick note.` : 'Quick note.'}</Heading>
        <Text style={text}>
          Thanks for reaching out about Sweep Capital Group. The curriculum covers three setups:
          Session Sweep, the 5–15 Gap, and the Power of 3. It comes with a weekly study path and
          journaling and review templates. We teach a written process. We do not promise results.
        </Text>
        <Text style={text}>
          There are two options, both one-time payments: The Course ($1,000, self-paced) and
          Course + Coaching ($1,500, adds 1:1 walkthroughs and trade reviews). If you are not sure
          either fits, book a free 15-minute call and we will work out which one fits, if either does.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={bookingUrl ?? `${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Prefer to read first? Both options are on the <a href={`${siteUrl}/mentorship`} style={{ color: '#8a6a22' }}>mentorship page</a>.
          </Text>
        ) : null}
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const Email = (props: Props) => (isFreeDownloadTier(props.tier) ? <FreeEmail {...props} /> : <ApplicantEmail {...props} />)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    isFreeDownloadTier(data?.tier) ? 'The one habit to set before your next session' : 'What the Sweep Capital mentorship covers',
  displayName: 'Nurture · Day 3',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', tier: 'Free Playbook' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
