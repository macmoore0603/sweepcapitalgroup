import { Body, Button, Container, Head, Heading, Html, Link, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  siteUrl?: string
  /** lead-submit `source` of the free download that was requested. */
  magnet?: string
  referralUrl?: string
}

type Magnet = {
  subject: string
  preview: string
  title: string
  intro: string
  assetLabel: string
  assetPath: string
  howTo: string
  guideLabel: string
  guidePath: string
}

const MAGNETS: Record<string, Magnet> = {
  'edge-checklist': {
    subject: 'Your ORB Pre-Trade Checklist (PDF link inside)',
    preview: '10 checks before you risk a dollar at the open.',
    title: 'ORB Pre-Trade Checklist',
    intro: "Here's your checklist. It's the routine for the open: mark the range, wait for the sweep, confirm, define the stop, size by risk.",
    assetLabel: 'Download the PDF',
    assetPath: '/orb-checklist.pdf',
    howTo:
      'How to use it: print it, fill boxes 1–9 before your first trade and box 10 after the session. If a box is empty, the answer is "no trade."',
    guideLabel: 'Read the ORB guide',
    guidePath: '/learn/opening-range-breakout-strategy',
  },
  checklist: {
    subject: 'Your Prop Firm Evaluation Checklist (link inside)',
    preview: 'Drawdown math, sizing, news, and when to stop.',
    title: 'Prop Firm Evaluation Checklist',
    intro: "Here's your checklist: the routine to run before, during and after each evaluation session — drawdown math, sizing, news, and when to stop.",
    assetLabel: 'Open the checklist',
    assetPath: '/checklist?delivered=1',
    howTo: 'How to use it: print it, fill it in before the session, and write your daily loss limit down before the first trade.',
    guideLabel: 'Read: how to approach a prop firm evaluation',
    guidePath: '/learn/pass-futures-prop-firm-evaluation',
  },
}

const DEFAULT_MAGNET = MAGNETS['edge-checklist']
const pick = (magnet?: string): Magnet => (magnet && MAGNETS[magnet]) || DEFAULT_MAGNET

const Email = ({ name, siteUrl, magnet, referralUrl }: Props) => {
  const m = pick(magnet)
  const base = (siteUrl || 'https://sweepcapitalgroup.com').replace(/\/$/, '')
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{m.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{`Your ${m.title}`}</Heading>
          <Text style={text}>{name ? `Hi ${name},` : 'Hi,'}</Text>
          <Text style={text}>{m.intro}</Text>
          <Section style={{ textAlign: 'center' as const, margin: '24px 0' }}>
            <Button href={`${base}${m.assetPath}`} style={btn}>{m.assetLabel}</Button>
          </Section>
          <Text style={small}>
            Button not working? Paste this into your browser: {`${base}${m.assetPath}`}
          </Text>
          <Text style={text}>{m.howTo}</Text>
          <Text style={text}>
            Next: <Link href={`${base}${m.guidePath}`} style={link}>{m.guideLabel}</Link>. If you'd like a second set of
            eyes on your plan, there's a free 15-minute call — just your questions, no pitch deck:{' '}
            <Link href={`${base}/call`} style={link}>book a time</Link>.
          </Text>
          <Text style={text}>
            Questions? Email <Link href="mailto:mac@sweepcapitalgroup.com" style={link}>mac@sweepcapitalgroup.com</Link>.
          </Text>
          {referralUrl ? (
            <Text style={small}>Know a trader who'd use this? Your personal link: {referralUrl}</Text>
          ) : null}
          <Text style={text}>— Mac, Sweep Capital Group</Text>
          <Text style={small}>
            Education only, not financial advice. Futures trading involves substantial risk of loss, including more than
            your initial deposit, and isn't suitable for everyone. Past performance doesn't guarantee future results.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => pick(data?.magnet).subject,
  displayName: 'Free download · checklist delivery',
  previewData: { name: 'Sam', siteUrl: 'https://sweepcapitalgroup.com', magnet: 'edge-checklist' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '28px', maxWidth: '580px', margin: '0 auto' }
const h1 = { fontSize: '22px', color: '#111', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '23px' }
const link = { color: '#8a6d2f' }
const small = { fontSize: '11px', color: '#999', marginTop: '14px' }
const btn = {
  backgroundColor: '#111',
  color: '#fff',
  fontSize: '14px',
  fontWeight: 'bold' as const,
  padding: '12px 22px',
  textDecoration: 'none',
}
