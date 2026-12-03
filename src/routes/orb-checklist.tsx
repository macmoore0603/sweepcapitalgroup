import { stashPendingLead, retryPendingLeads } from "@/lib/lead-fallback";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { LearnNav } from "@/components/LearnArticle";
import { getAttribution } from "@/lib/attribution";

const TITLE = "Free ORB Pre-Trade Checklist | Sweep Capital Group";
const DESCRIPTION =
  "A free, one-page Opening Range Breakout pre-trade checklist: mark the range, wait for the sweep, confirm, define your stop, and size by risk. Education, not advice.";
const URL = "https://sweepcapitalgroup.com/orb-checklist";
const DISCLAIMER =
  "Education only, not financial advice. Futures trading involves substantial risk of loss and isn't suitable for everyone. You can lose more than your initial deposit. Past performance doesn't guarantee future results.";

export const Route = createFileRoute("/orb-checklist")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: OrbChecklistPage,
});

const CHECKLIST: { n: string; title: string; body: string }[] = [
  {
    n: "01",
    title: "Mark the opening range",
    body: "I've marked the high and low of the opening range (first 5 or 15 minutes of the cash session, per my written plan) before I consider a trade.",
  },
  {
    n: "02",
    title: "Wait for the liquidity sweep",
    body: "Price has swept (traded through, then rejected) the range high or low, or a clearly marked prior-session level. No sweep, no trade.",
  },
  {
    n: "03",
    title: "Get confirmation",
    body: "I have confirmation: a decisive close back inside the range or displacement away from the swept level, per my written rules. I am not entering the first breakout spike.",
  },
  {
    n: "04",
    title: "Place a defined stop",
    body: "My stop is written and placed beyond the sweep wick. The trade is invalid if price accepts beyond that point. I will not move the stop farther away after entry.",
  },
  {
    n: "05",
    title: "Size the position by risk",
    body: "I sized the position from a fixed dollar risk (or percent of the account), using stop distance and the contract's tick value — not from a round number of contracts I feel like trading.",
  },
  {
    n: "06",
    title: "Check no-trade conditions",
    body: "I will stand down if there is no sweep, if price is chopping mid-range, if I am late to an already-extended move, if I have already hit my daily stop or trade cap, or if the setup is unclear.",
  },
  {
    n: "07",
    title: "Check the news calendar",
    body: "I checked the economic calendar for releases during or just after my session window (especially 8:30 and 10:00 a.m. ET). If a high-impact release is imminent and my plan says flat, I stay flat.",
  },
  {
    n: "08",
    title: "Stay inside the session window",
    body: "My trading window today is written (start and end, ET). I will not chase a setup after that window closes.",
  },
  {
    n: "09",
    title: "Honor the daily risk cap",
    body: "My maximum loss for the session is written in dollars. If it is hit, I stop trading for the day — whether or not I want to \"get it back.\"",
  },
  {
    n: "10",
    title: "Journal the session",
    body: "I will log this session: setup, planned risk, result after fees, whether I followed the plan, and one note to improve. I will screenshot the chart.",
  },
];

function checklistText() {
  const lines = [
    "SWEEP CAPITAL GROUP: ORB PRE-TRADE CHECKLIST",
    "",
    "Date: __________    Instrument: __________    Session: __________",
    "",
  ];
  for (const item of CHECKLIST) {
    lines.push(`[ ] ${item.n}  ${item.title}`);
    lines.push(`    ${item.body}`);
    lines.push("");
  }
  lines.push(DISCLAIMER);
  lines.push("", "Mentorship: https://sweepcapitalgroup.com/mentorship");
  return lines.join("\n");
}


const emailSchema = z.string().trim().email().max(255);

function OrbChecklistPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  // Re-send any lead whose save failed earlier on this device.
  useEffect(() => {
    void retryPendingLeads();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mail = emailSchema.safeParse(email);
    if (!mail.success) {
      toast.error("Enter a valid email");
      return;
    }
    // Email-only form: the API needs a name of 2+ characters, so use the email's local part (same as /playbook).
    const local = mail.data.split("@")[0]?.slice(0, 100) ?? "";
    const fullName = local.length >= 2 ? local : "Trader";
    setSending(true);
    try {
      const res = await fetch("/api/public/lead-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email: mail.data,
          tier: "ORB Checklist",
          source: "edge-checklist",
          ...getAttribution({ defaultCampaign: "edge-checklist" }),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error();
      setUnlocked(true);
    } catch {
      // Fail open: the save was attempted above. Keep the lead on this device for a background retry
      // and still show the checklist, so an outage never costs the visitor the download.
      stashPendingLead(
        { full_name: fullName, email: mail.data, tier: "ORB Checklist", source: "edge-checklist" },
        { defaultCampaign: "edge-checklist" },
      );
      setUnlocked(true);
      toast.message("Your checklist is below. We couldn't send the email copy just now; we'll retry in the background.");
    } finally {
      setSending(false);
    }
  };

  const downloadTxt = () => {
    const blob = new Blob([checklistText()], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = window.URL.createObjectURL(blob);
    a.download = "sweep-orb-pre-trade-checklist.txt";
    a.click();
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="print:hidden">
        <LearnNav />
      </div>
      <main className="px-6 md:px-10 py-16 md:py-20">
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <span className="font-mono text-accent text-[11px] uppercase tracking-[0.3em] print:hidden">
              Free · 1-page PDF · use it before the open
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter uppercase leading-[0.95]">
              ORB Pre-Trade Checklist
            </h1>
            <p className="text-muted-foreground text-pretty print:hidden">
              A one-page routine for the open: mark the range, wait for the sweep, confirm, and only then risk
              defined capital. Print it. Use it before every session.
            </p>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground print:hidden">
              <li>— Mark the opening range before you consider a trade</li>
              <li>— Wait for a liquidity sweep; no sweep, no trade</li>
              <li>— Confirm, then use a defined stop and size by risk</li>
              <li>— Stand down on no-trade conditions, check news, journal the session</li>
            </ul>
          </div>

          {!unlocked ? (
            <form onSubmit={submit} className="flex flex-col gap-4 border border-border p-6 print:hidden">
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  placeholder="you@email.com"
                  aria-label="Email address for the free checklist"
                  className="flex-1 bg-transparent border-b border-border py-3 focus:outline-none focus:border-accent text-lg placeholder:text-muted-foreground/40"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="px-8 py-4 bg-foreground text-background font-extrabold uppercase tracking-[0.2em] text-xs hover:bg-accent transition-colors disabled:opacity-50 sm:self-start"
              >
                {sending ? "Unlocking…" : "Send me the checklist"}
              </button>
              <p className="text-xs text-muted-foreground">
                Instant download on this page. We&apos;ll also email you a copy. Unsubscribe anytime.
              </p>
            </form>
          ) : (
            <>
              <div className="flex flex-col gap-3 border border-accent/40 p-5 print:hidden">
                <p className="font-bold">It&apos;s yours. Download or print it below.</p>
                <p className="text-sm text-muted-foreground">
                  We&apos;re also sending a copy to {email}. Next step (optional): want a second set of eyes on your
                  ORB plan?{" "}
                  <Link to="/call" className="text-accent underline underline-offset-4">
                    Book a free 15-minute call
                  </Link>
                  , or{" "}
                  <a href="/learn/opening-range-breakout-strategy" className="text-accent underline underline-offset-4">
                    read the ORB guide
                  </a>{" "}
                  first.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 print:hidden">
                <a
                  href="/orb-checklist.pdf"
                  download="sweep-orb-pre-trade-checklist.pdf"
                  className="px-5 py-3 bg-foreground text-background font-extrabold text-[11px] uppercase tracking-widest hover:bg-accent transition-colors"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-3 border border-border font-extrabold text-[11px] uppercase tracking-widest hover:border-accent transition-colors"
                >
                  Print
                </button>
                <button
                  type="button"
                  onClick={downloadTxt}
                  className="px-5 py-3 border border-border font-extrabold text-[11px] uppercase tracking-widest hover:border-accent transition-colors"
                >
                  Download (.txt)
                </button>
              </div>
              <div className="flex flex-col gap-6">
                {CHECKLIST.map((item) => (
                  <section key={item.n} className="flex gap-4">
                    <span className="mt-1 size-3.5 shrink-0 border border-foreground/60" aria-hidden />
                    <div className="flex flex-col gap-1">
                      <h2 className="text-lg font-extrabold uppercase tracking-tight">
                        <span className="font-mono text-accent text-xs mr-2">{item.n}</span>
                        {item.title}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}

          <div className="flex flex-col gap-3 border-t border-border pt-8 print:hidden">
            <p className="text-sm text-muted-foreground">
              Want structure and feedback on your own sessions? The Course is $1,000 and Course + Coaching is $1,500,
              both one-time. They are education, not signals and not a promise of results.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/mentorship"
                className="px-5 py-3 border border-accent text-accent font-extrabold text-[11px] uppercase tracking-widest hover:bg-accent hover:text-background transition-colors"
              >
                See what's inside
              </Link>
              <Link
                to="/call"
                className="px-5 py-3 border border-border font-extrabold text-[11px] uppercase tracking-widest hover:border-accent transition-colors"
              >
                Book a free 15-min call
              </Link>
              <a
                href="/learn/opening-range-breakout-strategy"
                className="px-5 py-3 border border-border font-extrabold text-[11px] uppercase tracking-widest hover:border-accent transition-colors"
              >
                Read the ORB guide
              </a>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-pretty">{DISCLAIMER}</p>
        </div>
      </main>
    </div>
  );
}
