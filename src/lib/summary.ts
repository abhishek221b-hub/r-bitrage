import type { CountryCode } from "@/data/countries";
import { formatINR, inrToLocal, type Billing, type ServiceAnalysis } from "./calc";
import { findOverlaps, totalRedundantINR, type OverlapGroup } from "./overlap";

/**
 * Deterministic, offline "summary model" — turns the selected stack into a
 * readable analysis (overlaps + reasons + value tips) using rules over the
 * pricing data. No network, no API key.
 */

export interface OverlapSummary {
  group: OverlapGroup;
  reason: string;
}

export interface StackSummary {
  headline: string;
  overlaps: OverlapSummary[];
  tips: string[];
  redundantINR: number;
}

const periodWord = (b: Billing) => (b === "monthly" ? "mo" : "yr");

function reasonFor(group: OverlapGroup, residence: CountryCode, billing: Billing): string {
  const keep = group.recommended;
  const others = group.items.filter((i) => i.service.id !== keep.service.id);
  const fn = group.label.toLowerCase();
  const keepPrice =
    keep.indiaPrice != null ? `India ${formatINR(keep.indiaINR)}/${periodWord(billing)}` : "your current rate";
  const dropNames = others.map((o) => o.service.name);
  const dropList =
    dropNames.length === 1
      ? dropNames[0]
      : `${dropNames.slice(0, -1).join(", ")} and ${dropNames[dropNames.length - 1]}`;
  const saving = inrToLocal(group.redundantINR, residence);
  return `Keep ${keep.service.name} (${keepPrice}) — the best value for ${fn}. ${dropList} ${
    others.length === 1 ? "covers" : "cover"
  } the same thing, so cancelling ${others.length === 1 ? "it" : "them"} frees about ${saving}/${periodWord(billing)}.`;
}

function planIndiaMonthly(plan: ServiceAnalysis["plan"]): number | null {
  const p = plan.prices.IN;
  if (!p) return null;
  if (p.monthly != null) return p.monthly;
  if (p.annual != null) return p.annual / 12;
  return null;
}

function buildTips(analyses: ServiceAnalysis[], residence: CountryCode, billing: Billing): string[] {
  const tips: string[] = [];
  const byId = new Map(analyses.map((a) => [a.service.id, a]));

  // 1. Apple One bundle overlap
  if (byId.has("apple-one")) {
    const standalone = ["apple-music", "apple-tv-plus", "icloud"]
      .filter((id) => byId.has(id))
      .map((id) => byId.get(id)!.service.name);
    if (standalone.length) {
      tips.push(
        `Apple One already bundles Apple Music, Apple TV+ and iCloud+ — you can drop the standalone ${standalone.join(", ")} you also picked.`
      );
    }
  }

  // 2. Premium AI tier right-sizing (your "Claude Max vs ChatGPT Go" case)
  const premiumAi = analyses.filter(
    (a) => a.service.category === "ai" && a.service.plans.length > 1 && a.plan.id !== a.service.plans[0].id
  );
  for (const a of premiumAi.slice(0, 2)) {
    const base = a.service.plans[0];
    tips.push(
      `You're on ${a.service.name} ${a.plan.label} — a premium tier. The ${base.label} tier costs far less and is plenty unless you're a heavy user.`
    );
  }

  // 3. India-only cheaper tiers (ChatGPT Go, Netflix Mobile)
  for (const a of analyses) {
    const cheaper = a.service.plans.find((p) => {
      const m = planIndiaMonthly(p);
      return p.indiaOnly && m != null && (a.indiaPrice == null || m < (a.indiaPrice ?? Infinity));
    });
    if (cheaper && tips.length < 6) {
      const m = planIndiaMonthly(cheaper)!;
      tips.push(
        `${a.service.name} has an India-only ${cheaper.label} tier (₹${Math.round(m)}/mo) — far cheaper if its limits suit you.`
      );
    }
  }

  // 4. Annual billing nudge
  if (billing === "monthly") {
    const annualWins = analyses.filter((a) => {
      const p = a.service.plans.find((pl) => pl.id === a.plan.id)?.prices.IN;
      return p && p.monthly != null && p.annual != null && p.annual < p.monthly * 12;
    });
    if (annualWins.length >= 2) {
      tips.push(
        `${annualWins.length} of your picks are cheaper billed annually (e.g. ${annualWins
          .slice(0, 2)
          .map((a) => a.service.name)
          .join(", ")}) — switch the toggle to compare.`
      );
    }
  }

  // 5. Globally-priced services — nothing to switch
  const global = analyses.filter((a) => a.service.switchMethod === "none");
  if (global.length) {
    tips.push(
      `${global.length} service${global.length > 1 ? "s are" : " is"} priced the same worldwide (e.g. ${global
        .slice(0, 3)
        .map((a) => a.service.name)
        .join(", ")}) — keep ${global.length > 1 ? "them" : "it"} on local billing; there's nothing to gain in India.`
    );
  }

  return tips.slice(0, 6);
}

export function summarizeStack(
  analyses: ServiceAnalysis[],
  residence: CountryCode,
  billing: Billing
): StackSummary {
  const groups = findOverlaps(analyses);
  const redundantINR = totalRedundantINR(groups);
  const overlaps: OverlapSummary[] = groups.map((g) => ({ group: g, reason: reasonFor(g, residence, billing) }));
  const tips = buildTips(analyses, residence, billing);

  let headline: string;
  if (groups.length === 0) {
    headline = `No duplicates found across your ${analyses.length} service${analyses.length === 1 ? "" : "s"} — each one covers a different job.`;
  } else {
    const dupCount = groups.reduce((s, g) => s + g.items.length - 1, 0);
    headline = `You're paying for ${dupCount} duplicate${dupCount === 1 ? "" : "s"} across ${groups.length} categor${
      groups.length === 1 ? "y" : "ies"
    }. Consolidating frees about ${inrToLocal(redundantINR, residence)}/${periodWord(billing)}.`;
  }

  return { headline, overlaps, tips, redundantINR };
}
