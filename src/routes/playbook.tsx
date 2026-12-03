import { createFileRoute, Link } from "@tanstack/react-router";
import { OptInForm } from "@/components/OptInForm";
import { LOGO_SMALL } from "@/lib/logo-small";
const logo = LOGO_SMALL;

export const Route = createFileRoute("/playbook")({
  component: PlaybookPage,
  head: () => ({
    meta: [
      { title: "Free Session Sweep Playbook | Sweep Capital Group" },
      {
        name: "description",
        content:
          "Get the free Session Sweep Playbook: the 5-15 Gap and Power of 3 framework for futures traders, written out in full. Sent to your inbox in under a minute.",
      },
      { property: "og:title", content: "Free Session Sweep Playbook | Sweep Capital Group" },
      {
        property: "og:description",
        content:
          "The Session Sweep, 5-15 Gap, and Power of 3 framework, written out in full. Free, no call required. Education, not advice.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sweepcapitalgroup.com/playbook" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Free Session Sweep Playbook | Sweep Capital Group" },
      {
        name: "twitter:description",
        content:
          "The Session Sweep, 5-15 Gap, and Power of 3 framework, written out in full. Free, no call required. Education, not advice.",
      },
    ],
    links: [{ rel: "canonical", href: "https://sweepcapitalgroup.com/playbook" }],
  }),
});

const PARTS = [
  {
    n: "01",
    title: "Session Sweep",
    body: "Price runs the prior session's high or low to take liquidity, then rejects. That sweep is the only valid reason to be interested. No sweep, no trade.",
  },
  {
    n: "02",
    title: "The 5–15 Gap",
    body: "After the sweep, drop to the 5m and 15m. You want the inefficiency left behind by the displacement leg. Entry is the retrace into that gap — never the breakout.",
  },
  {
    n: "03",
    title: "Power of 3",
    body: "Accumulation → Manipulation → Distribution. The sweep is the manipulation. You trade the distribution leg only, so the stop sits above the wick and the target sits at opposing session liquidity.",
  },
];

function PlaybookPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-accent selection:text-background">
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-border">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logo}
            alt="Sweep Capital Group logo"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
          <span className="font-extrabold tracking-tighter text-xl uppercase">Sweep</span>
        </Link>
        <div className="flex items-center gap-5">
          <Link
            to="/call"
            className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            Free 15-min Call
          </Link>
          <Link
            to="/mentorship"
            className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            Mentorship
          </Link>
        </div>
      </nav>

      <main className="px-6 md:px-10 py-20 max-w-3xl mx-auto space-y-16">
        <header className="space-y-6">
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
            Free Download
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter uppercase leading-[0.95]">
            The Session Sweep Playbook
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            We keep it simple: a session sweep and a 5–15 gap, confirmed by Power of 3. This is that
            entire framework, written out in full — free, no call required.
          </p>

          <OptInForm placement="playbook-page" openHref="#inside" openLabel="Read the playbook now" />
        </header>

        <section id="inside" className="space-y-10 scroll-mt-24">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            What's inside
          </h2>
          {PARTS.map((p) => (
            <article key={p.n} className="border-l-2 border-accent/50 pl-6 space-y-2">
              <span className="font-mono text-[10px] text-accent">{p.n}</span>
              <h3 className="text-2xl font-extrabold tracking-tighter uppercase">{p.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{p.body}</p>
            </article>
          ))}
        </section>

        <section className="border-t border-border pt-10 space-y-4">
          <h2 className="text-2xl font-extrabold tracking-tighter uppercase">
            Want it walked through live?
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            The playbook is the whole framework, written out. If you want it applied to your own charts
            and risk, the 15-minute call is free and there is no obligation. The Course ($1,000) and
            Course + Coaching ($1,500) are one-time options if you want the full curriculum. Education,
            not a promise of results.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/call"
              className="inline-block px-8 py-4 bg-foreground text-background font-extrabold uppercase tracking-[0.2em] text-xs hover:bg-accent transition-colors duration-500"
            >
              Book a free 15-min call
            </Link>
            <Link
              to="/mentorship"
              className="inline-block px-8 py-4 border border-border font-extrabold uppercase tracking-[0.2em] text-xs hover:border-accent hover:text-accent transition-colors duration-500"
            >
              See the programs
            </Link>
          </div>
        </section>

        <p className="text-xs text-muted-foreground/60 leading-relaxed">
          Educational content only. Trading involves substantial risk of loss, you can lose more than your
          initial deposit, and it is not suitable for everyone.
        </p>
      </main>
    </div>
  );
}
