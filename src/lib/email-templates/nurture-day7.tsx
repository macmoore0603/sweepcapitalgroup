import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { RISK_LINE, isFreeDownloadTier } from './nurture-shared'

interface Props { name?: string; siteUrl?: string; tier?: string }

const FreeEmail = ({ name, siteUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Three places new futures traders get stuck, and what to do about each.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name}, where most people get stuck.` : 'Where most people get stuck.'}</Heading>
        <Text style={text}>
          After a week with a checklist or playbook, the same three problems show up for most new
          futures traders:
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
          Each one is a process problem, not a talent problem, and a written routine helps with
          all three. That is the focus of our course: the Session Sweep method, risk rules, and a
          routine you write down. It is a one-time $1,000. It is education, not signals, and it
          is not a promise of results.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={`${siteUrl}/call`} style={btn}>Talk it over on a free 15-min call</Button>
          </Section>
        ) : null}
        {siteUrl ? (
          <Text style={text}>
            Or look at the program details on the <a href={`${siteUrl}/mentorship`} style={{ color: '#8a6a22' }}>mentorship page</a>.
          </Text>
        ) : null}
        <Text style={text}>Not interested? Use the unsubscribe link below and we will stop.</Text>
        <Text style={small}>{RISK_LINE}</Text>
      </Container>
    </Body>
  </Html>
)

const ApplicantEmail = ({ name, siteUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Last check-in before we close your file.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{name ? `${name} — last check-in.` : 'Last check-in.'}</Heading>
        <Text style={text}>
          It's been a week since you asked about Sweep Capital Group. We're closing your file
          unless you want to move forward. The $1,000 Edge tier is the fastest way in.
        </Text>
        {siteUrl ? (
          <Section style={{ textAlign: 'center' as const, margin: '28px 0' }}>
            <Button href={siteUrl} style={btn}>Enroll now</Button>
          </Section>
        ) : null}
        <Text style={text}>
          No hard feelings if the timing isn't right. Use the unsubscribe link below and we'll leave you alone.
        </Text>
        <Text style={small}>Educational content. Not financial advice.</Text>
      </Container>
    </Body>
  </Html>
)

const Email = (props: Props) => (isFreeDownloadTier(props.tier) ? <FreeEmail {...props} /> : <ApplicantEmail {...props} />)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    isFreeDownloadTier(data?.tier) ? 'Three places new futures traders get stuck' : 'Last check-in from Sweep Capital Group',
  displayName: 'Nurture · Day 7',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', tier: 'Free Playbook' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', color: '#0a0a0a', margin: '0 0 12px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '22px' }
const small = { fontSize: '12px', color: '#888', marginTop: '24px' }
const btn = { backgroundColor: '#c9a55c', color: '#0a0a0a', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 700 }
