import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META } from "@/data/services";
import { formatINR, formatMoney, type Billing, type ServiceAnalysis } from "./calc";
import { functionOf } from "./overlap";

/**
 * Browser-side call to the Claude Messages API. The API key is supplied by the
 * user at runtime and kept only in localStorage — never bundled or committed.
 * We hit the REST endpoint directly with the browser-access header so the app
 * stays dependency-free and works as a static build.
 */

const KEY_STORAGE = "rupeewise-claude-key";
const ENDPOINT = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-opus-4-8";

export const getApiKey = (): string => {
  try {
    return localStorage.getItem(KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
};
export const setApiKey = (key: string) => localStorage.setItem(KEY_STORAGE, key.trim());
export const clearApiKey = () => localStorage.removeItem(KEY_STORAGE);
export const hasApiKey = () => getApiKey().length > 0;

export interface ClaudeOverlap {
  function: string;
  services: string[];
  keep: string;
  drop: string[];
  monthlySavingINR: number;
  reason: string;
}

export interface ClaudeAnalysis {
  summary: string;
  overlaps: ClaudeOverlap[];
  tips: string[];
}

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string", description: "1-2 sentence headline on the stack's overlap & consolidation potential." },
    overlaps: {
      type: "array",
      description: "One entry per set of services that duplicate the same function.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          function: { type: "string", description: "The shared function, e.g. 'Music streaming'." },
          services: { type: "array", items: { type: "string" }, description: "Names of the overlapping services." },
          keep: { type: "string", description: "The single service to keep (best value / features)." },
          drop: { type: "array", items: { type: "string" }, description: "Services to cancel." },
          monthlySavingINR: { type: "integer", description: "Approx monthly INR saved by dropping the duplicates." },
          reason: { type: "string", description: "Short rationale for the recommendation." },
        },
        required: ["function", "services", "keep", "drop", "monthlySavingINR", "reason"],
      },
    },
    tips: {
      type: "array",
      items: { type: "string" },
      description: "Other value tips (e.g. tier right-sizing, bundles, no-overlap notes). 1-4 items.",
    },
  },
  required: ["summary", "overlaps", "tips"],
};

const SYSTEM = `You are a subscriptions value analyst for an NRI (non-resident Indian) audience.
You are given the user's selected subscriptions with their current price and the India price.
Identify OVERLAPS — services that cover the same function so the user is paying twice (e.g. Spotify + Amazon Music both do music streaming; Apple One bundles Apple Music + Apple TV+ + iCloud so holding those separately is redundant).
For each overlap, recommend the single best-value option to KEEP and which to DROP, with a brief reason that weighs price, features and lock-in.
Also right-size tiers where relevant (e.g. if someone pays for Claude Max but is light usage, a cheaper tier or ChatGPT Go may suffice; flag when a premium tier isn't worth it).
Estimate monthly INR saved per overlap from dropping duplicates.
Be concise, specific and practical. Only flag genuine overlaps — do not invent them. If there are none, return an empty overlaps array and say so in the summary.`;

function buildPrompt(analyses: ServiceAnalysis[], residence: CountryCode, billing: Billing): string {
  const lines = analyses.map((a) => {
    const fn = functionOf(a.service.id).label;
    const cur = a.localPrice != null ? `${formatMoney(a.localPrice, a.localCurrency)}/${billing === "monthly" ? "mo" : "yr"}` : "n/a";
    const india = a.indiaPrice != null ? formatINR(a.indiaPrice) : "n/a";
    return `- ${a.service.name} (${a.plan.label} · ${CATEGORY_META[a.service.category].label} · function: ${fn}) — you pay ${cur} [${formatINR(a.localINR)}], India price ${india}, verdict: ${a.verdict}`;
  });
  return `User is based in ${COUNTRIES[residence].name}, billed ${billing}. Their selected subscriptions:\n\n${lines.join("\n")}\n\nAnalyse overlaps and recommend consolidation.`;
}

export async function analyzeStack(
  analyses: ServiceAnalysis[],
  residence: CountryCode,
  billing: Billing
): Promise<ClaudeAnalysis> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("No Claude API key set.");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 8000,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium", format: { type: "json_schema", schema: RESPONSE_SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content: buildPrompt(analyses, residence, billing) }],
    }),
  });

  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const err = await res.json();
      detail = err?.error?.message ?? detail;
    } catch {
      /* ignore */
    }
    if (res.status === 401) throw new Error("Invalid API key — check it and try again.");
    if (res.status === 429) throw new Error("Rate limited by Claude — wait a moment and retry.");
    throw new Error(`Claude API error: ${detail}`);
  }

  const data = await res.json();
  const text: string | undefined = Array.isArray(data?.content)
    ? data.content.find((b: { type: string }) => b.type === "text")?.text
    : undefined;
  if (!text) throw new Error("Claude returned no analysis.");

  let parsed: ClaudeAnalysis;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Could not parse Claude's response.");
  }
  return {
    summary: parsed.summary ?? "",
    overlaps: Array.isArray(parsed.overlaps) ? parsed.overlaps : [],
    tips: Array.isArray(parsed.tips) ? parsed.tips : [],
  };
}
