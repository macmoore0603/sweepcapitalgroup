import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { LearnNav } from "@/components/LearnArticle";
import { OptInForm } from "@/components/OptInForm";
import { CONTRACTS, calcRisk, parseAmount, type ContractKey } from "@/lib/risk-calculator";

const TITLE = "Futures Position Size & Prop Firm Risk Calculator | Sweep";
const DESCRIPTION =
  "Free futures position size calculator for MNQ, MES, NQ and ES. Size each trade from your drawdown, see contracts allowed and how many full losses your cushion can take. Education only.";
const URL = "https://sweepcapitalgroup.com/risk-calculator";
const OG_IMAGE = "https://sweepcapitalgroup.com/og-card.jpg";
const DISCLAIMER =
  "Risk disclaimer: Futures trading involves substantial risk of loss and is not suitable for every investor. You can lose more than your initial deposit. This calculator is an educational tool, not financial advice or a recommendation to buy or sell any contract. Results ignore commissions, fees, and slippage, and stops can fill worse than planned in fast markets. Always check your own firm's or broker's current rules.";

const FAQ: { q: string; a: string }[] = [
  {
    q: "How do I calculate futures position size?",
    a: "Decide your dollar risk for the trade, then divide it by the risk per contract (stop size in points times the contract's point value). Round down to a whole number of contracts. For example, $200 of risk with a 20-point stop on MNQ ($2 per point) is $40 per contract, so 5 contracts.",
  },
  {
    q: "Why size from the drawdown instead of the account size?",
    a: "In a prop firm evaluation or funded account, the drawdown (max loss limit) is the money you can actually lose before the account fails, and it is usually a small fraction of the stated account size. Risking a percentage of the account size can mean risking a large share of the real cushion on one trade.",
  },
  {
    q: "What are the point values of MNQ, MES, NQ and ES?",
    a: "MNQ is $2 per index point, MES is $5, NQ is $20, and ES is $50. Micro contracts are one-tenth the size of the matching E-mini contract.",
  },
  {
    q: "Does this calculator include commissions and slippage?",
    a: "No. It uses the stop distance and point value only. Commissions, fees, and slippage add to real losses, so leave some room below your maximum.",
  },
];

export const Route = createFileRoute("/risk-calculator")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:alt", content: "Sweep Capital Group futures risk calculator" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Futures Position Size & Prop Firm Risk Calculator",
          url: URL,
          description: DESCRIPTION,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          publisher: {
            "@type": "Organization",
            name: "Sweep Capital Group",
            url: "https://sweepcapitalgroup.com",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: RiskCalculatorPage,
});

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  });
const pct = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;

const inputCls =
  "w-full bg-transparent border border-border px-4 py-3 text-lg text-foreground focus:outline-none focus:border-accent placeholder:text-muted-foreground/40";
const labelCls = "font-mono text-[11px] uppercase tracking-widest text-muted-foreground";

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  prefix,
  suffix,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-muted-foreground">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} ${prefix ? "pl-8" : ""} ${suffix ? "pr-14" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-mono uppercase text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border border-border p-5 flex flex-col gap-1">
      <span className={labelCls}>{label}</span>
      <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
        {value}
      </span>
      {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
    </div>
  );
}

function Calculator() {
  const [account, setAccount] = useState("50000");
  const [drawdown, setDrawdown] = useState("2000");
  const [riskMode, setRiskMode] = useState<"pct" | "usd">("pct");
  const [riskValue, setRiskValue] = useState("10");
  const [contract, setContract] = useState<ContractKey>("MNQ");
  const [stop, setStop] = useState("20");

  const accountN = parseAmount(account);
  const drawdownN = parseAmount(drawdown);
  const riskN = parseAmount(riskValue);
  const stopN = parseAmount(stop);

  const result = useMemo(
    () =>
      calcRisk({
        accountSize: accountN,
        drawdown: drawdownN,
        riskMode,
        riskValue: riskN,
        contract,
        stopPoints: stopN,
      }),
    [accountN, drawdownN, riskMode, riskN, contract, stopN],
  );

  const pv = CONTRACTS[contract].pointValue;
  const sameOnAccount =
    riskMode === "pct" && accountN > drawdownN && riskN > 0 ? (accountN * riskN) / 100 : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Risk calculator inputs"
      >
        <Field
          id="rc-account"
          label="Account size"
          prefix="$"
          value={account}
          onChange={setAccount}
          hint="The stated account size (e.g. a 50K evaluation)."
        />
        <Field
          id="rc-drawdown"
          label="Max loss limit / trailing drawdown"
          prefix="$"
          value={drawdown}
          onChange={setDrawdown}
          hint="The dollars you can lose before the account fails. Use your current cushion if the drawdown has already trailed up."
        />
        <div className="flex flex-col gap-2">
          <span className={labelCls}>Risk per trade</span>
          <div className="flex gap-2" role="radiogroup" aria-label="Risk per trade unit">
            {(
              [
                ["pct", "% of drawdown"],
                ["usd", "$ amount"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={riskMode === k}
                onClick={() => setRiskMode(k)}
                className={`px-4 py-2 font-mono text-[11px] uppercase tracking-widest border transition-colors ${
                  riskMode === k
                    ? "border-accent text-accent"
                    : "border-border text-muted-foreground hover:border-accent"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <Field
            id="rc-risk"
            label={riskMode === "pct" ? "Percent of drawdown" : "Dollars per trade"}
            prefix={riskMode === "usd" ? "$" : undefined}
            suffix={riskMode === "pct" ? "%" : undefined}
            value={riskValue}
            onChange={setRiskValue}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className={labelCls}>Contract</span>
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="radiogroup"
            aria-label="Contract"
          >
            {(Object.keys(CONTRACTS) as ContractKey[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={contract === k}
                onClick={() => setContract(k)}
                className={`px-3 py-3 border flex flex-col items-start transition-colors ${
                  contract === k ? "border-accent" : "border-border hover:border-accent"
                }`}
              >
                <span
                  className={`text-lg font-extrabold ${contract === k ? "text-accent" : "text-foreground"}`}
                >
                  {k}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  ${CONTRACTS[k].pointValue}/pt
                </span>
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {CONTRACTS[contract].name}: ${pv} per point ({CONTRACTS[contract].tick}).
          </span>
        </div>
        <Field
          id="rc-stop"
          label="Stop size"
          suffix="pts"
          value={stop}
          onChange={setStop}
          hint="Distance from entry to stop, in index points."
        />
      </form>

      <div className="flex flex-col gap-4" aria-live="polite">
        {!result ? (
          <p className="border border-border p-6 text-muted-foreground">
            Enter a drawdown, risk per trade, and stop size above zero to see the numbers.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Stat
                label="$ risk per trade"
                value={usd(result.riskBudget)}
                sub={
                  riskMode === "pct" ? `${pct(riskN)} of ${usd(drawdownN)}` : "Your fixed budget"
                }
              />
              <Stat
                label="$ risk per contract"
                value={usd(result.riskPerContract)}
                sub={`${stopN} pts × $${pv}/pt`}
              />
              <Stat
                label="Contracts allowed"
                value={String(result.contracts)}
                sub={
                  result.contracts > 0
                    ? `Actual risk ${usd(result.actualRisk)} (${pct(result.pctOfDrawdown)} of drawdown)`
                    : "Rounded down"
                }
              />
              <Stat
                label="Full losses to drawdown"
                value={result.fullLosses === null ? "—" : String(result.fullLosses)}
                sub={
                  result.fullLosses === null
                    ? "No position fits"
                    : result.remainder && result.remainder > 0.005
                      ? `In a row, leaving ${usd(Math.round(result.remainder * 100) / 100)} of cushion`
                      : "In a row, using the whole drawdown"
                }
              />
            </div>
            {result.contracts === 0 && (
              <div
                role="alert"
                className="border border-destructive/60 bg-destructive/10 p-5 text-sm text-foreground"
              >
                <strong className="font-extrabold">
                  Even 1 {contract} is more than your risk budget.
                </strong>{" "}
                One contract with a {stopN}-point stop risks {usd(result.riskPerContract)}, above
                your {usd(result.riskBudget)} limit. Options: a tighter stop that still fits your
                plan, a smaller contract (micros are one-tenth the size), a lower-risk setup, or no
                trade.
              </div>
            )}
            {result.contracts > 0 && result.fullLosses !== null && result.fullLosses < 5 && (
              <div role="alert" className="border border-accent/50 p-5 text-sm text-foreground">
                Heads up:{" "}
                {result.fullLosses === 1
                  ? "a single full loss"
                  : `${result.fullLosses} full losses in a row`}{" "}
                would use up the drawdown. Losing streaks are normal, so many traders size so the
                cushion can absorb a long one.
              </div>
            )}
            {sameOnAccount !== null && (
              <p className="border-l-2 border-accent/50 pl-4 text-sm text-muted-foreground text-pretty">
                Compare: {pct(riskN)} of the {usd(accountN)} account size would be{" "}
                {usd(sameOnAccount)} per trade
                {sameOnAccount >= drawdownN
                  ? `, more than your entire ${usd(drawdownN)} drawdown.`
                  : `, ${((sameOnAccount / drawdownN) * 100).toFixed(0)}% of your ${usd(drawdownN)} drawdown on one trade.`}{" "}
                That's why this tool sizes from the drawdown.
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Math only: ignores commissions, fees, and slippage. Nothing you type is saved or sent
              anywhere.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function RiskCalculatorPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <LearnNav />
      <main className="px-6 md:px-10 pt-16 md:pt-24 pb-20">
        <div className="max-w-5xl mx-auto">
          <Link
            to="/learn"
            className="font-mono text-accent text-[11px] uppercase tracking-[0.3em] hover:underline"
          >
            ← Learn · Free tool
          </Link>
          <h1 className="mt-4 text-4xl md:text-6xl font-extrabold tracking-tighter leading-[0.95]">
            Futures Position Size &amp; Prop Firm Risk Calculator
          </h1>
          <p className="mt-6 max-w-[65ch] text-lg text-muted-foreground text-pretty">
            Size every trade from the money you can actually lose. Enter your drawdown, risk per
            trade, contract, and stop to see how many contracts fit and how many full losses your
            cushion can take. Free, no sign-up.
          </p>

          <section className="mt-12" aria-label="Calculator">
            <Calculator />
          </section>

          <div className="max-w-3xl">
            <section className="mt-16">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">How to use it</h2>
              <ol className="mt-4 flex flex-col gap-2 list-decimal pl-6 text-base md:text-lg text-muted-foreground">
                <li>
                  Enter the account size and the max loss limit or trailing drawdown from your
                  account's rules.
                </li>
                <li>
                  Pick your risk per trade, as a percent of the drawdown or a fixed dollar amount.
                </li>
                <li>
                  Choose the contract and enter the stop distance your setup needs, in points.
                </li>
                <li>
                  Read the contracts allowed (always rounded down) and how many full losses in a row
                  the drawdown can absorb at that size.
                </li>
              </ol>
            </section>

            <section className="mt-12">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Why size from the drawdown, not the account size
              </h2>
              <p className="mt-4 text-base md:text-lg text-muted-foreground text-pretty leading-relaxed">
                In an evaluation or funded account, the stated account size is not the money at
                risk. The drawdown is. A 50K account with a $2,000 drawdown fails after $2,000 of
                losses, so 1% of the "account" ($500) is really a quarter of your cushion on one
                trade. Sizing from the drawdown keeps each loss small relative to what you can
                actually lose.
              </p>
              <p className="mt-4 text-base md:text-lg text-muted-foreground text-pretty leading-relaxed">
                If your drawdown trails, the cushion can shrink even on trades that close at
                breakeven. Re-enter your current cushion, not the starting number. The{" "}
                <a
                  href="/learn/trailing-drawdown-explained"
                  className="text-accent underline underline-offset-2 hover:text-foreground"
                >
                  trailing drawdown guide
                </a>{" "}
                explains how that works, and{" "}
                <a
                  href="/learn/pass-futures-prop-firm-evaluation"
                  className="text-accent underline underline-offset-2 hover:text-foreground"
                >
                  how to approach a prop firm evaluation
                </a>{" "}
                covers the rest of the process. Stop too wide for even one contract? See{" "}
                <a
                  href="/learn/micro-futures-mnq-mes-explained"
                  className="text-accent underline underline-offset-2 hover:text-foreground"
                >
                  micro futures (MNQ and MES) explained
                </a>
                .
              </p>
            </section>

            <section className="mt-12">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Frequently asked questions
              </h2>
              <div className="mt-6 flex flex-col gap-6">
                {FAQ.map((f) => (
                  <div key={f.q}>
                    <h3 className="text-lg font-semibold text-foreground">{f.q}</h3>
                    <p className="mt-2 text-muted-foreground text-pretty leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <aside className="my-12 border border-accent/40 p-6 md:p-8 flex flex-col gap-4">
              <span className="font-mono text-accent text-[11px] uppercase tracking-[0.3em]">
                Free playbook
              </span>
              <p className="text-foreground text-lg font-semibold">
                Get the free ORB playbook. The Session Sweep Playbook lays out the opening-session
                framework we teach (Session Sweep, 5–15 Gap, Power of 3) in full. Free, no call
                required.
              </p>
              <OptInForm placement="risk-calculator" buttonLabel="Get the free ORB playbook" />
              <p className="text-xs text-muted-foreground">
                Education, not advice. You can lose more than your initial deposit. No income or
                results are promised.
              </p>
            </aside>

            <p className="mt-12 text-xs text-muted-foreground text-pretty">{DISCLAIMER}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
