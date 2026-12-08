// Shared helpers for the nurture emails (copy only; no sending logic).
// Free-download opt-ins are stored with these tiers (leads.capital_size / nurture_state.tier).
// Keep in sync with FREE_DOWNLOAD_TIERS in src/routes/api/public/revenue/tick.ts (booking-nudge exclusion).
export const FREE_DOWNLOAD_TIERS = ['Free Playbook', 'ORB Checklist', 'Prop Firm Checklist', 'Trade Journal']

export const isFreeDownloadTier = (tier?: string) => !!tier && FREE_DOWNLOAD_TIERS.includes(tier)

export const RISK_LINE =
  'Educational content only, not financial advice. Futures trading involves substantial risk of loss, you can lose more than your initial deposit, and it is not suitable for every investor. Past performance does not guarantee future results.'
