export type CountryCode = "IN" | "US" | "UK" | "DE" | "CA";

export interface Country {
  code: CountryCode;
  name: string;
  currency: string;
  symbol: string;
  /** 1 unit of this currency in INR (indicative mid-market, 13 June 2026) */
  fxToINR: number;
  /** indicative day-on-day % move, for the ticker (negative = INR strengthened) */
  fxChangePct: number;
  locale: string;
}

export const FX_LAST_UPDATED = "13 Jun 2026";

export const COUNTRIES: Record<CountryCode, Country> = {
  IN: { code: "IN", name: "India", currency: "INR", symbol: "₹", fxToINR: 1, fxChangePct: 0, locale: "en-IN" },
  US: { code: "US", name: "United States", currency: "USD", symbol: "$", fxToINR: 95.47, fxChangePct: 0.18, locale: "en-US" },
  UK: { code: "UK", name: "United Kingdom", currency: "GBP", symbol: "£", fxToINR: 127.66, fxChangePct: -0.12, locale: "en-GB" },
  DE: { code: "DE", name: "Germany", currency: "EUR", symbol: "€", fxToINR: 110.13, fxChangePct: 0.27, locale: "de-DE" },
  CA: { code: "CA", name: "Canada", currency: "CAD", symbol: "C$", fxToINR: 68.41, fxChangePct: -0.05, locale: "en-CA" },
};

export const RESIDENCE_COUNTRIES: CountryCode[] = ["US", "UK", "DE", "CA"];

/** Countries a subscription can currently be billed from (includes India). */
export const SOURCE_COUNTRIES: CountryCode[] = ["IN", "US", "UK", "DE", "CA"];

const CURRENCY_TO_INR: Record<string, number> = {
  INR: 1,
  USD: COUNTRIES.US.fxToINR,
  GBP: COUNTRIES.UK.fxToINR,
  EUR: COUNTRIES.DE.fxToINR,
  CAD: COUNTRIES.CA.fxToINR,
};

export function toINR(amount: number, currency: string): number {
  return amount * (CURRENCY_TO_INR[currency] ?? 1);
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  USD: "$",
  GBP: "£",
  EUR: "€",
  CAD: "C$",
};
