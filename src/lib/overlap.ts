import { inrToLocal, type ServiceAnalysis } from "./calc";
import type { CountryCode } from "@/data/countries";

/**
 * Maps each service to a functional category, so two services that do the same
 * job (e.g. Spotify and Amazon Music) can be flagged as overlapping.
 */
const SERVICE_FUNCTION: Record<string, { key: string; label: string }> = {
  spotify: { key: "music", label: "Music streaming" },
  "apple-music": { key: "music", label: "Music streaming" },
  tidal: { key: "music", label: "Music streaming" },
  "amazon-music": { key: "music", label: "Music streaming" },
  "youtube-music": { key: "music", label: "Music streaming" },
  audible: { key: "audiobooks", label: "Audiobooks" },
  netflix: { key: "video", label: "Video streaming" },
  "disney-plus": { key: "video", label: "Video streaming" },
  "amazon-prime": { key: "video", label: "Video streaming" },
  "apple-tv-plus": { key: "video", label: "Video streaming" },
  max: { key: "video", label: "Video streaming" },
  crunchyroll: { key: "video", label: "Video streaming" },
  "youtube-premium": { key: "video", label: "Video streaming" },
  chatgpt: { key: "ai-assistant", label: "AI assistant / chatbot" },
  claude: { key: "ai-assistant", label: "AI assistant / chatbot" },
  "google-ai": { key: "ai-assistant", label: "AI assistant / chatbot" },
  perplexity: { key: "ai-assistant", label: "AI assistant / chatbot" },
  "github-copilot": { key: "ai-coding", label: "AI coding tool" },
  cursor: { key: "ai-coding", label: "AI coding tool" },
  lovable: { key: "ai-coding", label: "AI coding tool" },
  midjourney: { key: "ai-image", label: "AI image generation" },
  deepl: { key: "translation", label: "Translation" },
  grammarly: { key: "writing", label: "Writing assistant" },
  "google-one": { key: "cloud", label: "Cloud storage" },
  icloud: { key: "cloud", label: "Cloud storage" },
  dropbox: { key: "cloud", label: "Cloud storage" },
  "apple-one": { key: "bundle", label: "Apple bundle (Music + TV+ + iCloud)" },
  "microsoft-365": { key: "office", label: "Office suite" },
  canva: { key: "design", label: "Design tool" },
  "adobe-cc": { key: "design", label: "Design tool" },
  figma: { key: "design", label: "Design tool" },
  notion: { key: "notes", label: "Notes / docs" },
  "1password": { key: "password", label: "Password manager" },
  "x-premium": { key: "social", label: "Social / posting" },
  linkedin: { key: "career", label: "Professional network" },
  "coursera-plus": { key: "learning", label: "Online learning" },
  udemy: { key: "learning", label: "Online learning" },
  duolingo: { key: "learning", label: "Online learning" },
  strava: { key: "fitness", label: "Fitness" },
};

export function functionOf(serviceId: string): { key: string; label: string } {
  return SERVICE_FUNCTION[serviceId] ?? { key: serviceId, label: "Other" };
}

export interface OverlapGroup {
  key: string;
  label: string;
  items: ServiceAnalysis[];
  /** Cheapest-to-keep option (lowest India price) */
  recommended: ServiceAnalysis;
  /** Monthly INR spent on the duplicates you could drop */
  redundantINR: number;
}

const valueOf = (a: ServiceAnalysis) => (a.indiaINR > 0 ? a.indiaINR : a.localINR);

/** Group selected services that perform the same function and have >1 member. */
export function findOverlaps(analyses: ServiceAnalysis[]): OverlapGroup[] {
  const buckets = new Map<string, ServiceAnalysis[]>();
  for (const a of analyses) {
    const { key } = functionOf(a.service.id);
    if (key === "bundle") continue; // handled narratively by the AI step
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(a);
  }

  const groups: OverlapGroup[] = [];
  for (const [key, items] of buckets) {
    if (items.length < 2) continue;
    const label = functionOf(items[0].service.id).label;
    const recommended = [...items].sort((x, y) => valueOf(x) - valueOf(y))[0];
    const redundantINR = items
      .filter((i) => i.service.id !== recommended.service.id)
      .reduce((s, i) => s + i.localINR, 0);
    groups.push({ key, label, items, recommended, redundantINR });
  }
  // biggest redundant spend first
  return groups.sort((a, b) => b.redundantINR - a.redundantINR);
}

export function totalRedundantINR(groups: OverlapGroup[]): number {
  return groups.reduce((s, g) => s + g.redundantINR, 0);
}

/** Local-currency string for an INR amount (for display). */
export function redundantLocal(amountINR: number, residence: CountryCode): string {
  return inrToLocal(amountINR, residence);
}
