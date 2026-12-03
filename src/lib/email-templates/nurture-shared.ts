// Shared helpers for the nurture emails (copy only; no sending logic).
// Free-download opt-ins are stored with these tiers (leads.capital_size / nurture_state.tier).
export const FREE_DOWNLOAD_TIERS = ['Free Playbook', 'ORB Checklist', 'Prop Firm Checklist']

export const isFreeDownloadTier = (tier?: string) => !!tier && FREE_DOWNLOAD_TIERS.includes(tier)

export const RISK_LINE =
  'Educational content only, not financial advice. Futures trading involves substantial risk of loss and is not suitable for every investor. Past performance does not guarantee future results.'
