/**
 * Curated catalog of the site's public pages and their current copy.
 *
 * Browser-safe: no env reads, no I/O. Imported by the MCP server so external
 * agents can read the site before proposing changes.
 */

export type SiteSection = {
  id: string;
  heading: string;
  copy: string;
};

export type SitePage = {
  path: string;
  title: string;
  purpose: string;
  sections: SiteSection[];
};

export const SITE_PAGES: SitePage[] = [
  {
    path: "/",
    title: "Sweep Capital Group — Futures Trading Education",
    purpose: "Primary landing page. Routes visitors to /mentorship or the free playbook opt-in.",
    sections: [
      {
        id: "hero",
        heading: "LEARN TO TRADE futures WITH A WRITTEN, RISK-FIRST PLAN.",
        copy: "Three written setups — the Session Sweep, the 5–15 Gap, and the Power of 3 — plus the risk rules and session reviews that go with them. Self-paced Course ($1,000) or Course + Coaching with 1:1 walkthroughs ($1,500). One-time payment, no subscriptions.",
      },
      {
        id: "hero-optin",
        heading: "Start free: get the Session Sweep Playbook",
        copy: "No spam. Education, not financial advice. Futures trading involves substantial risk of loss, and you can lose more than your initial deposit.",
      },
      {
        id: "process",
        heading: "THREE STEPS TO A WRITTEN TRADING PROCESS.",
        copy: "01 Choose a Program — Pick The Course or Course + Coaching on the mentorship page. One-time payment, secure checkout. 02 Onboarding Call — A 15-minute call to map the Session Sweep, 5–15 Gap, and Power of 3 onto the sessions and pairs you actually trade. 03 Trade the Framework — One sweep, one gap, one direction per session — with trade reviews and risk limits. Coaching members get 1:1 walkthroughs during the coaching window we agree on.",
      },
      {
        id: "tiers",
        heading: "Program Tiers",
        copy: "One-time payment. No subscriptions. The Course — $1,000 (Self-Paced): The complete self-paced curriculum: Session Sweep, the 5–15 Gap, Power of 3, and the risk rules behind them. Course + Coaching — $1,500 (Most Popular): Everything in The Course, plus 1:1 walkthroughs and trade reviews during the coaching window we agree on. Managed Trading — $1,000 (Not Available): Not currently available for purchase. All-Inclusive — $2,000 (Not Available): Not currently available for purchase.",
      },
      {
        id: "methodology",
        heading: "PRECISION Methodology",
        copy: "01 Session Sweep — We map prior session highs and lows, wait for liquidity at those levels to be taken, and only then consider an entry on the reversal — a pattern to study and test, not a sure thing. 02 5–15 Gap — A precision entry model on the 5- and 15-minute timeframes. We isolate the displacement gap left behind by aggressive orderflow and execute on the retest with defined risk. 03 Power of 3 — Accumulation, manipulation, distribution. Every session can follow the same three-phase footprint — once you can read it, you have a written checklist for when to consider an entry and where to define risk. Nothing is automatic, and nothing is guaranteed.",
      },
      {
        id: "founder",
        heading: "Mac Moore, Founder, Owner & CEO",
        copy: "Mac Moore founded Sweep Capital Group in Johns Creek to teach newer futures traders a written, repeatable process. His starting point is simple: the market does not reward intelligence — it rewards process. The approach is unromantic: clear rules, position sizing, and consistent review. Coaching members get personal walkthroughs and trade reviews against the same written rules and risk limits taught in the course.",
      },
      {
        id: "start",
        heading: "Ready to start?",
        copy: "Choose The Course or Course + Coaching on the mentorship page. One-time payment, secure checkout, and next steps by email right after.",
      },
      {
        id: "contact",
        heading: "Johns Creek, Georgia.",
        copy: "Headquarters: Johns Creek, Georgia. Mailing Address: Sweep Capital Group, 11555 Medlock Bridge Rd, Johns Creek, GA 30097.",
      },
    ],
  },
  {
    path: "/mentorship",
    title: "Programs — Sweep Capital Group",
    purpose: "The single checkout path. Two purchasable programs; two shown as not available.",
    sections: [
      {
        id: "tier-course",
        heading: "The Course — $1,000",
        copy: "Self-paced curriculum. One-time payment. Full mentorship course access, lifetime updates, private student community, one-time payment — no subscriptions.",
      },
      {
        id: "tier-course-coaching",
        heading: "Course + Coaching — $1,500 (Most Popular)",
        copy: "Course plus step-by-step personal guidance. Everything in The Course, step-by-step 1:1 walkthroughs, direct messaging access, and 1:1 walkthroughs and trade reviews during the coaching window we agree on.",
      },
      {
        id: "tier-managed",
        heading: "Managed Trading — $1,000 (Not Available)",
        copy: "Not currently available for purchase.",
      },
      {
        id: "tier-all-in",
        heading: "All-Inclusive — $2,000 (Not Available)",
        copy: "Not currently available for purchase.",
      },
      {
        id: "faq-eligibility",
        heading: "Eligibility — Who this is for",
        copy: "Do I need prior trading experience? No. The Course assumes zero experience and builds from the ground up. Is there a minimum account size? For self-trading tiers, $500–$2,000 in starting capital is the practical floor. Country requirements? Open to US residents 18+. International students can enroll in The Course; direct coaching is US-only at this time. What broker do I need? We'll recommend a vetted broker on your kickoff call.",
      },
      {
        id: "faq-refunds",
        heading: "Refunds — Where we stand",
        copy: "Is there a refund window? The Course and Course + Coaching include a 7-day satisfaction window from the date of first login — full refund, no questions, if the material isn't for you. Are results guaranteed? No. Trading outcomes depend on the market and your own execution. We provide curriculum and coaching access, not returns. Can I upgrade after I start? Yes. The Course can be upgraded to Course + Coaching within 30 days, and we credit 100% of what you've already paid.",
      },
    ],
  },
  {
    path: "/about",
    title: "About — Sweep Capital Group",
    purpose: "Firm and founder background.",
    sections: [
      {
        id: "body",
        heading: "About",
        copy: "Firm and founder background for Sweep Capital Group, Johns Creek, Georgia.",
      },
    ],
  },
  {
    path: "/book",
    title: "Book a call — Sweep Capital Group",
    purpose: "Onboarding call scheduling for submitted leads.",
    sections: [
      {
        id: "body",
        heading: "Schedule your onboarding call",
        copy: "Booking page used after a lead form is submitted.",
      },
    ],
  },
  {
    path: "/playbook",
    title: "Session Sweep Playbook — Sweep Capital Group",
    purpose: "Lead-magnet landing page for the free playbook.",
    sections: [
      {
        id: "body",
        heading: "The Session Sweep Playbook",
        copy: "Free lead magnet: the written Session Sweep checklist.",
      },
    ],
  },
  {
    path: "/orb-checklist",
    title: "ORB Checklist — Sweep Capital Group",
    purpose: "Opening range breakout checklist landing page with lead form.",
    sections: [
      {
        id: "body",
        heading: "ORB Checklist",
        copy: "Free opening range breakout checklist with a lead form.",
      },
    ],
  },
  {
    path: "/refer",
    title: "Refer & Earn — Sweep Capital Group",
    purpose: "Referral program lookup and stats.",
    sections: [
      {
        id: "body",
        heading: "Refer & Earn",
        copy: "Look up your referral link and see clicks, enrollments, and volume.",
      },
    ],
  },
  {
    path: "/privacy",
    title: "Privacy Policy — Sweep Capital Group",
    purpose: "Legal privacy policy.",
    sections: [
      {
        id: "body",
        heading: "Privacy Policy",
        copy: "Privacy policy. Mailing address: 11555 Medlock Bridge Rd, Johns Creek, GA 30097.",
      },
    ],
  },
  {
    path: "/terms",
    title: "Terms — Sweep Capital Group",
    purpose: "Legal terms of service.",
    sections: [
      {
        id: "body",
        heading: "Terms of Service",
        copy: "Terms of service. Mailing address: 11555 Medlock Bridge Rd, Johns Creek, GA 30097.",
      },
    ],
  },
];

export const SITE_PAGE_PATHS: string[] = SITE_PAGES.map((p) => p.path);

export function findSitePage(path: string): SitePage | undefined {
  const clean = path.trim().replace(/\/+$/, "") || "/";
  return SITE_PAGES.find((p) => p.path === clean);
}
