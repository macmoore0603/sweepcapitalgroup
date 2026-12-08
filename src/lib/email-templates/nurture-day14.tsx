import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { RISK_LINE, isFreeDownloadTier } from './nurture-shared'

interface Props { name?: string; siteUrl?: string; tier?: string; bookingUrl?: string }

// Free-download variant. Does not use `name` (free opt-ins store the email prefix as the name) and
// does not state a price. NOTE: day 14 only sends if revenue_settings.nurture_day_offsets is [3,7,14].
const FreeEmail = ({ siteUrl, bookingUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>One question, then we will step back.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>One question.</Heading>
        <Text style={text}>
          Two weeks ago you downloaded one of our free resources. This is the last note in this
          series, so here is a direct question: what is the hardest part of trading futures for you
          right now? If you want a second opinion, bring it to the free 15-minute call.
        </Text>
        <Text style={text}>
          If you would rather have a structured path, the mentorship page has the program details,
          and the call is a no-obligation way to ask questions first.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={bookingUrl ?? `${siteUrl}/call`} style={btn}>Book a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Or see the <a href={`${siteUrl}/mentorship`} style={{ color: '#8a6a22' }}>program details</a>.
          </Text>
        ) : null}
        <Text style={text}>
          Either way, thanks for reading. You can unsubscribe with the link below at any time.
        </Text>
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, siteUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Last note from us. Here is where everything lives if you want it later.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, one last note.` : 'One last note.'}</Heading>
        <Text style={text}>
          Two weeks ago you reached out about Sweep Capital Group. This is our last scheduled
          email, so here is where everything lives if you want it later.
        </Text>
        <Text style={text}>
          The Course is $1,000 one-time and self-paced. Course + Coaching is $1,500 one-time and
          adds 1:1 walkthroughs and trade reviews. Both are on the mentorship page, and the free
          15-minute call is there if you want to talk first.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={`${siteUrl}/mentorship`} style={btn}>See both options</Button>
          </Section>
        ) : null}
        <Text style={text}>
          Thanks for your time. Use the unsubscribe link below any time and we'll remove you.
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
    isFreeDownloadTier(data?.tier) ? 'One question before we step back' : 'Last scheduled note from Sweep Capital Group',
  displayName: 'Nurture · Day 14',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', tier: 'Free Playbook' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
