import { COUNTRIES, toINR, type CountryCode } from "@/data/countries";
import type { Service } from "@/data/services";

export type Billing = "monthly" | "annual";

export type Verdict = "switch" | "marginal" | "parity" | "optimal" | "keep-local";

export interface ServiceAnalysis {
  service: Service;
  /** The country the user currently pays this subscription from */
  fromCountry: CountryCode;
  /** Source-country price for the chosen billing period, in source currency */
  localPrice: number | null;
  localCurrency: string;
  /** India price for the chosen billing period, in its listed currency */
  indiaPrice: number | null;
  indiaCurrency: string;
  /** Both converted to INR for the chosen billing period */
  localINR: number;
  indiaINR: number;
  savingsINR: number;
  savingsPct: number;
  /** true when the annual figure is estimated as monthly x12 */
  localEstimated: boolean;
  indiaEstimated: boolean;
  verdict: Verdict;
}

function periodPrice(
  service: Service,
  country: CountryCode,
  billing: Billing
): { price: number | null; currency: string; estimated: boolean } {
  const p = service.prices[country];
  if (!p) return { price: null, currency: "INR", estimated: false };
  if (billing === "monthly") {
    if (p.monthly != null) return { price: p.monthly, currency: p.currency, estimated: false };
    if (p.annual != null) return { price: p.annual / 12, currency: p.currency, estimated: true };
  } else {
    if (p.annual != null) return { price: p.annual, currency: p.currency, estimated: false };
    if (p.monthly != null) return { price: p.monthly * 12, currency: p.currency, estimated: true };
  }
  return { price: null, currency: p.currency, estimated: false };
}

export function analyzeService(
  service: Service,
  fromCountry: CountryCode,
  billing: Billing
): ServiceAnalysis {
  const local = periodPrice(service, fromCountry, billing);
  const india = periodPrice(service, "IN", billing);

  const localINR = local.price != null ? toINR(local.price, local.currency) : 0;
  const indiaINR = india.price != null ? toINR(india.price, india.currency) : 0;
  const savingsINR = localINR - indiaINR;
  const savingsPct = localINR > 0 ? (savingsINR / localINR) * 100 : 0;

  let verdict: Verdict;
  if (fromCountry === "IN") {
    verdict = "optimal";
  } else if (service.geoBlocked) {
    verdict = "keep-local";
  } else if (savingsPct < 10) {
    verdict = "parity";
  } else if (savingsPct < 25 && (service.hurdle === "medium" || service.hurdle === "high")) {
    verdict = "marginal";
  } else {
    verdict = "switch";
  }

  return {
    service,
    fromCountry,
    localPrice: local.price,
    localCurrency: local.currency,
    indiaPrice: india.price,
    indiaCurrency: india.currency,
    localINR,
    indiaINR,
    savingsINR,
    savingsPct,
    localEstimated: local.estimated,
    indiaEstimated: india.estimated,
    verdict,
  };
}

export const VERDICT_META: Record<
  Verdict,
  { label: string; short: string; tone: "green" | "amber" | "slate" | "rose" }
> = {
  switch: { label: "Switch to India billing", short: "Switch", tone: "green" },
  marginal: { label: "Marginal — probably not worth it", short: "Marginal", tone: "amber" },
  parity: { label: "Global pricing — keep local", short: "Parity", tone: "slate" },
  optimal: { label: "Already on India billing", short: "Optimal", tone: "green" },
  "keep-local": { label: "Geo-blocked — keep local", short: "Geo-blocked", tone: "rose" },
};

export interface PortfolioSummary {
  usedCount: number;
  switchable: ServiceAnalysis[];
  blocked: ServiceAnalysis[];
  /** No action needed — global pricing, marginal savings, or already on India billing */
  parity: ServiceAnalysis[];
  localTotalINR: number;
  optimizedTotalINR: number;
  totalSavingsINR: number;
  savingsPct: number;
}

/** Summarize the user's selected stack. Savings are only counted for "switch" verdicts. */
export function summarizePortfolio(analyses: ServiceAnalysis[]): PortfolioSummary {
  const switchable = analyses.filter((a) => a.verdict === "switch");
  const blocked = analyses.filter((a) => a.verdict === "keep-local");
  const parity = analyses.filter(
    (a) => a.verdict === "parity" || a.verdict === "marginal" || a.verdict === "optimal"
  );

  const localTotalINR = analyses.reduce((s, a) => s + a.localINR, 0);
  const totalSavingsINR = switchable.reduce((s, a) => s + a.savingsINR, 0);
  const optimizedTotalINR = localTotalINR - totalSavingsINR;

  return {
    usedCount: analyses.length,
    switchable,
    blocked,
    parity,
    localTotalINR,
    optimizedTotalINR,
    totalSavingsINR,
    savingsPct: localTotalINR > 0 ? (totalSavingsINR / localTotalINR) * 100 : 0,
  };
}

export function formatMoney(amount: number, currency: string, maxFraction = 2): string {
  const symbol =
    currency === "INR" ? "₹" : currency === "USD" ? "$" : currency === "GBP" ? "£" : currency === "EUR" ? "€" : currency === "CAD" ? "C$" : currency + " ";
  const formatted = amount.toLocaleString(currency === "INR" ? "en-IN" : "en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : maxFraction,
  });
  return `${symbol}${formatted}`;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

/** Convert an INR amount into a country's currency for display */
export function inrToLocal(amountINR: number, country: CountryCode): string {
  const c = COUNTRIES[country];
  return formatMoney(amountINR / c.fxToINR, c.currency, 0);
}
