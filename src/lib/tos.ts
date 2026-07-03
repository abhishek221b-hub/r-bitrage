import { COUNTRIES, type CountryCode } from "@/data/countries";
import type { Service } from "@/data/services";
import type { ServiceAnalysis } from "./calc";

/**
 * How tightly a provider ties a subscription to your country of residence — and
 * how actively they enforce it. This is the counter-weight to raw arbitrage:
 * the cheapest billing country is the wrong choice if holding it from abroad
 * breaches the terms you agreed to and risks suspension or a forced re-price.
 *
 *  - global   : one worldwide price, no residency clause. Use it anywhere. No risk.
 *  - lax       : nominally region-tied, but individual accounts are rarely checked.
 *  - moderate  : explicit residency / account-region clauses; periodic checks.
 *                A gray area the provider can quietly unwind.
 *  - strict    : clear residency requirement + active enforcement (IP, household,
 *                payment-geo checks). Real risk of lock-out or downgrade.
 */
export type TosEnforcement = "global" | "lax" | "moderate" | "strict";

export const ENFORCEMENT_META: Record<
  TosEnforcement,
  { label: string; tone: "sage" | "taupe" | "amber" | "clay" }
> = {
  global: { label: "Global terms", tone: "sage" },
  lax: { label: "Loosely enforced", tone: "taupe" },
  moderate: { label: "Residency clause", tone: "amber" },
  strict: { label: "Strict residency", tone: "clay" },
};

/**
 * Per-service enforcement overrides. Everything not listed is inferred:
 *  switchMethod "none" → global · geoBlocked → strict · otherwise → lax.
 */
const ENFORCEMENT: Record<string, TosEnforcement> = {
  // Actively geo-enforced video — clear residency requirement
  netflix: "strict",
  "disney-plus": "strict",
  "amazon-prime": "strict",
  max: "strict",
  crunchyroll: "moderate",
  // Account-region tied — gray area, occasionally unwound
  "youtube-premium": "moderate",
  "youtube-music": "moderate",
  "apple-music": "moderate",
  "apple-tv-plus": "moderate",
  icloud: "moderate",
  "apple-one": "moderate",
  audible: "moderate",
  "amazon-music": "moderate",
  // Genuinely global pricing despite a regional checkout
  chatgpt: "global",
};

export function enforcementOf(service: Service): TosEnforcement {
  const override = ENFORCEMENT[service.id];
  if (override) return override;
  if (service.switchMethod === "none") return "global";
  if (service.geoBlocked) return "strict";
  return "lax";
}

/** Service-specific explanation of *why* the residency tie matters. */
const RISK_NOTE: Record<string, string> = {
  netflix:
    "Netflix ties your plan to your signup country and runs periodic household & IP checks. An India-billed account used long-term from abroad can be flagged, downgraded to local pricing, or locked.",
  "disney-plus":
    "Disney+/JioHotstar is region-locked — the Indian account and its catalog are meant for use inside India. Streaming it abroad long-term breaches the terms and the catalog won't match.",
  "amazon-prime":
    "Prime is tied to your Amazon.in account and its India-only benefits (delivery, Amazon Pay). Running it as your everyday Prime from abroad sits outside its intended use.",
  max: "Max (HBO) enforces region by IP and account country. An India-region subscription isn't valid for ongoing use outside India.",
  crunchyroll:
    "Crunchyroll sets catalog and pricing by region. An India-region account viewed from abroad serves a different, restricted catalog.",
};

export interface ResidencyRisk {
  enforcement: TosEnforcement;
  /** True once the user has actually modelled this service on India billing. */
  active: boolean;
  title: string;
  /** Why the residency tie matters for this service. */
  why: string;
  /** The recommendation, framed around where they actually live. */
  recommendation: string;
}

/**
 * Flags the residency / ToS exposure of running a service on India billing
 * while you actually live in `residence`. Returns null when there's no real
 * risk (you live in India, or the service has global terms / is loosely
 * enforced). `onIndia` = the user has set this service's source to India.
 */
export function residencyRisk(
  service: Service,
  residence: CountryCode,
  onIndia: boolean
): ResidencyRisk | null {
  if (residence === "IN") return null; // you live in India — India billing is correct
  const enforcement = enforcementOf(service);
  if (enforcement !== "moderate" && enforcement !== "strict") return null;

  const home = COUNTRIES[residence].name;
  const strict = enforcement === "strict";
  const why =
    RISK_NOTE[service.id] ??
    (strict
      ? `${service.name} requires your account region to match where you live and actively checks it. An India-billed account is a clear terms breach while you're based in ${home}.`
      : `${service.name} ties your account region to your residence and can require it match your real address. Moving to the India store while you live in ${home} is a gray area they can unwind.`);

  return {
    enforcement,
    active: onIndia,
    title: strict ? "Keep this where you live" : "Residency gray area",
    why,
    recommendation: strict
      ? `You spend most of your time in ${home}, so hold ${service.name} on ${home} billing — even though India is cheaper. The savings aren't worth a locked account.`
      : `Safer to keep ${service.name} on ${home} billing unless you genuinely split your year with India. Switch only if you're comfortable with the gray area.`,
  };
}

export interface ResidencyFlag extends ResidencyRisk {
  analysis: ServiceAnalysis;
}

/** All flagged services in the current stack, strict first. */
export function residencyFlags(
  analyses: ServiceAnalysis[],
  residence: CountryCode
): ResidencyFlag[] {
  const flags: ResidencyFlag[] = [];
  for (const a of analyses) {
    const risk = residencyRisk(a.service, residence, a.fromCountry === "IN");
    if (risk) flags.push({ ...risk, analysis: a });
  }
  return flags.sort((x, y) => {
    // strict before moderate; active (already on India) before advisory
    const rank = (f: ResidencyFlag) =>
      (f.enforcement === "strict" ? 2 : 0) + (f.active ? 1 : 0);
    return rank(y) - rank(x);
  });
}
