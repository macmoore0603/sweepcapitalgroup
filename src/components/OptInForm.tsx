import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { getAttribution } from "@/lib/attribution";
import { retryPendingLeads, stashPendingLead } from "@/lib/lead-fallback";

type Props = {
  /**
   * Where on the site this form lives (hero, home-footer, exit, playbook-page, learn-mid, learn-end).
   * Sent in `notes` so leads can be split by placement. The `source` field stays "playbook"
   * because lead-submit only sends the playbook email for `source === "playbook"`.
   */
  placement: string;
  /** `tier` value sent to lead-submit. */
  tier?: string;
  ariaLabel?: string;
  buttonLabel?: string;
  /** Where "open it now" goes after a successful signup. Omit to hide that link. */
  openHref?: string;
  openLabel?: string;
  /** Layout: stacked on small screens, inline from `sm` up. */
  className?: string;
  /** Called after a successful signup (e.g. to reveal gated content). */
  onSuccess?: () => void;
};

/**
 * Single-field free-playbook opt-in. Posts to the existing `/api/public/lead-submit`
 * contract ({ success, lead_id, booking_token }) with first-touch attribution, and shows
 * the next steps on success: open the playbook now, book a free call, see the programs.
 */
export function OptInForm({
  placement,
  tier = "Free Playbook",
  ariaLabel = "Email address for the free playbook",
  buttonLabel = "Send it",
  openHref = "/playbook#inside",
  openLabel = "Open the playbook now",
  className = "",
  onSuccess,
}: Props) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  // Re-send any lead whose save failed earlier on this device.
  useEffect(() => {
    void retryPendingLeads();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.string().trim().email().max(255).safeParse(email);
    if (!parsed.success) {
      toast.error("Enter a valid email");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/public/lead-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: parsed.data.split("@")[0]?.slice(0, 100) || "Trader",
          email: parsed.data,
          tier,
          source: "playbook",
          notes: `Opt-in placement: ${placement}`,
          ...getAttribution(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error();
      setDone(true);
      onSuccess?.();
    } catch {
      // Fail open: the save was attempted above. Keep the lead for a background retry and point to the playbook page.
      stashPendingLead({
        full_name: parsed.data.split("@")[0]?.slice(0, 100) || "Trader",
        email: parsed.data,
        tier,
        source: "playbook",
      });
      toast.message("We couldn't send the email just now. The playbook is open at sweepcapitalgroup.com/playbook. We'll retry in the background.");
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className={`flex flex-col gap-4 ${className}`} role="status">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          You&rsquo;re in. Check your inbox for the playbook.
        </p>
        <div className="flex flex-wrap gap-3">
          {openHref && (
            <a
              href={openHref}
              className="px-5 py-3 bg-foreground text-background font-extrabold text-[11px] uppercase tracking-widest hover:bg-accent transition-colors"
            >
              {openLabel}
            </a>
          )}
          <Link
            to="/call"
            className="px-5 py-3 border border-accent text-accent font-extrabold text-[11px] uppercase tracking-widest hover:bg-accent hover:text-background transition-colors"
          >
            Book a free 15-min call
          </Link>
          <Link
            to="/mentorship"
            className="px-5 py-3 border border-border font-extrabold text-[11px] uppercase tracking-widest hover:border-accent transition-colors"
          >
            See the programs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`flex flex-col sm:flex-row gap-4 ${className}`}>
      <input
        required
        type="email"
        autoComplete="email"
        value={email}
        onChange={(ev) => setEmail(ev.target.value)}
        maxLength={255}
        placeholder="you@email.com"
        aria-label={ariaLabel}
        className="flex-1 bg-transparent border-b border-border py-4 focus:outline-none focus:border-accent text-lg placeholder:text-muted-foreground/40"
      />
      <button
        type="submit"
        disabled={sending}
        className="px-8 py-4 bg-foreground text-background font-extrabold uppercase tracking-[0.2em] text-xs hover:bg-accent transition-colors duration-500 disabled:opacity-50"
      >
        {sending ? "Sending…" : buttonLabel}
      </button>
    </form>
  );
}
