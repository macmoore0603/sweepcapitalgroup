/**
 * First-touch attribution for every lead form.
 *
 * `__root.tsx` stores the visitor's first landing (UTMs, referrer, landing page, ref code)
 * in sessionStorage under `lnc_attribution`. Forms read from it first and fall back to the
 * current URL, so a visitor who lands on `/?utm_source=facebook`, browses, then opts in
 * on `/playbook` is still credited to the original channel.
 */
export const ATTRIBUTION_STORAGE_KEY = "lnc_attribution";

export type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  ref?: string;
  referrer?: string;
  landing_page?: string;
};

export function getAttribution(options: { defaultCampaign?: string } = {}): Attribution {
  if (typeof window === "undefined") return {};
  let first: Record<string, string> = {};
  try {
    const stored = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (stored) first = JSON.parse(stored) as Record<string, string>;
  } catch {
    // ignore storage/parse errors and fall back to the URL
  }
  const params = new URLSearchParams(window.location.search);
  const pick = (k: string) => first[k] || params.get(k) || undefined;
  return {
    utm_source: pick("utm_source"),
    utm_medium: pick("utm_medium"),
    utm_campaign: pick("utm_campaign") ?? options.defaultCampaign,
    utm_term: pick("utm_term"),
    utm_content: pick("utm_content"),
    ref: pick("ref"),
    referrer: first.referrer || document.referrer || undefined,
    landing_page: (first.landing_page || window.location.href).slice(0, 2048),
  };
}
