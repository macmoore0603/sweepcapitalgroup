/** Pure position-size math for the /risk-calculator tool. No storage, no network. */

export type ContractKey = "MNQ" | "MES" | "NQ" | "ES";

/** CME point values (USD per 1.00 index point, per contract). Matches the micro futures learn guide. */
export const CONTRACTS: Record<ContractKey, { name: string; pointValue: number; tick: string }> = {
  MNQ: { name: "Micro E-mini Nasdaq-100", pointValue: 2, tick: "0.25 pt = $0.50" },
  MES: { name: "Micro E-mini S&P 500", pointValue: 5, tick: "0.25 pt = $1.25" },
  NQ: { name: "E-mini Nasdaq-100", pointValue: 20, tick: "0.25 pt = $5.00" },
  ES: { name: "E-mini S&P 500", pointValue: 50, tick: "0.25 pt = $12.50" },
};

export type RiskInputs = {
  accountSize: number;
  drawdown: number;
  riskMode: "pct" | "usd";
  riskValue: number;
  contract: ContractKey;
  stopPoints: number;
};

export type RiskResult = {
  /** Dollar risk budget per trade (before rounding contracts down). */
  riskBudget: number;
  /** Dollars lost per contract if the stop is hit. */
  riskPerContract: number;
  /** Whole contracts that fit inside the budget (floored, min 0). */
  contracts: number;
  /** Dollars actually at risk with that many contracts. */
  actualRisk: number;
  /** Consecutive full stop-outs (at actualRisk) the drawdown can absorb. null when 0 contracts. */
  fullLosses: number | null;
  /** Cushion left after those full losses. null when 0 contracts. */
  remainder: number | null;
  /** Actual risk as a % of the drawdown and of the account. */
  pctOfDrawdown: number;
  pctOfAccount: number | null;
};

const EPS = 1e-9;

export function parseAmount(raw: string): number {
  const n = Number(raw.replace(/[$,%\s]/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

/** Returns null when inputs are missing or invalid. */
export function calcRisk(i: RiskInputs): RiskResult | null {
  const pv = CONTRACTS[i.contract]?.pointValue;
  if (!pv || !(i.drawdown > 0) || !(i.stopPoints > 0) || !(i.riskValue > 0)) return null;
  const riskBudget = i.riskMode === "pct" ? (i.drawdown * i.riskValue) / 100 : i.riskValue;
  const riskPerContract = i.stopPoints * pv;
  const contracts = Math.max(0, Math.floor(riskBudget / riskPerContract + EPS));
  const actualRisk = contracts * riskPerContract;
  const fullLosses = contracts > 0 ? Math.floor(i.drawdown / actualRisk + EPS) : null;
  const remainder = fullLosses !== null ? Math.max(0, i.drawdown - fullLosses * actualRisk) : null;
  return {
    riskBudget,
    riskPerContract,
    contracts,
    actualRisk,
    fullLosses,
    remainder,
    pctOfDrawdown: (actualRisk / i.drawdown) * 100,
    pctOfAccount: i.accountSize > 0 ? (actualRisk / i.accountSize) * 100 : null,
  };
}
