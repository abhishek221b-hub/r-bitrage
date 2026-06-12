import type { CountryCode } from "./countries";

export type Category = "music" | "video" | "ai" | "cloud" | "tools" | "professional";

export type Hurdle = "none" | "low" | "medium" | "high";

export interface PricePoint {
  /** Monthly plan price in `currency`. null = no monthly plan offered. */
  monthly: number | null;
  /** Annual plan price in `currency`. null = no annual plan (monthly x12 is used as estimate). */
  annual: number | null;
  currency: string;
}

export interface Service {
  id: string;
  name: string;
  tier: string;
  category: Category;
  /** simple-icons slug used by BrandIcon (falls back to monogram) */
  iconSlug: string;
  monogram: string;
  brandColor: string;
  prices: Partial<Record<CountryCode, PricePoint>>;
  hurdle: Hurdle;
  /** Actively geo-blocked or regionally tied — switching is not worth it */
  geoBlocked: boolean;
  hurdleNotes: string;
  howTo?: string[];
  note?: string;
}

export const CATEGORY_META: Record<Category, { label: string; description: string }> = {
  music: { label: "Music", description: "Audio streaming" },
  video: { label: "Video", description: "Video streaming & OTT" },
  ai: { label: "AI", description: "AI assistants, models & dev tools" },
  cloud: { label: "Cloud & Storage", description: "Cloud storage & office suites" },
  tools: { label: "Tools", description: "Design & productivity tools" },
  professional: { label: "Professional", description: "Career & networking" },
};

export const PRICES_LAST_VERIFIED = "June 2026";

/**
 * Indicative published list prices (standard individual tiers) as of June 2026.
 * Always re-verify on the provider's site before switching billing country.
 */
export const SERVICES: Service[] = [
  // ───────────────────────── MUSIC ─────────────────────────
  {
    id: "spotify",
    name: "Spotify",
    tier: "Premium Individual",
    category: "music",
    iconSlug: "spotify",
    monogram: "S",
    brandColor: "#1DB954",
    prices: {
      IN: { monthly: 119, annual: 1189, currency: "INR" },
      US: { monthly: 11.99, annual: null, currency: "USD" },
      UK: { monthly: 11.99, annual: null, currency: "GBP" },
      DE: { monthly: 10.99, annual: null, currency: "EUR" },
      CA: { monthly: 11.99, annual: null, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Account country must match your payment method. Switching to India requires an Indian card/UPI. Playback works worldwide once switched — no VPN needed day to day.",
    howTo: [
      "Open Spotify Account settings → change country to India (needs an India IP at the moment of switching).",
      "Add an Indian payment method (UPI, Indian credit/debit card).",
      "Subscribe to Premium at Indian pricing — listen from anywhere.",
    ],
    note: "India also offers cheap prepaid plans (day/month packs) with no auto-renewal.",
  },
  {
    id: "apple-music",
    name: "Apple Music",
    tier: "Individual",
    category: "music",
    iconSlug: "applemusic",
    monogram: "AM",
    brandColor: "#FA243C",
    prices: {
      IN: { monthly: 99, annual: 999, currency: "INR" },
      US: { monthly: 10.99, annual: 109, currency: "USD" },
      UK: { monthly: 10.99, annual: 109, currency: "GBP" },
      DE: { monthly: 10.99, annual: 109, currency: "EUR" },
      CA: { monthly: 10.99, annual: 109, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Tied to your Apple ID region. Changing region requires cancelling existing subscriptions, spending store credit, and an Indian payment method. Many NRIs keep a second India Apple ID just for media.",
    howTo: [
      "Use (or create) an Apple ID with region set to India.",
      "Add an Indian card or use Apple ID balance topped up via Indian methods.",
      "Subscribe — your library syncs to whichever ID is signed into Media & Purchases.",
    ],
  },

  // ───────────────────────── VIDEO ─────────────────────────
  {
    id: "netflix",
    name: "Netflix",
    tier: "Premium 4K",
    category: "video",
    iconSlug: "netflix",
    monogram: "N",
    brandColor: "#E50914",
    prices: {
      IN: { monthly: 649, annual: null, currency: "INR" },
      US: { monthly: 24.99, annual: null, currency: "USD" },
      UK: { monthly: 18.99, annual: null, currency: "GBP" },
      DE: { monthly: 19.99, annual: null, currency: "EUR" },
      CA: { monthly: 23.99, annual: null, currency: "CAD" },
    },
    hurdle: "high",
    geoBlocked: true,
    hurdleNotes:
      "Actively geo-enforced. Pricing follows your signup country and Netflix's household/IP checks flag long-term use from another region. Catalogs differ heavily. Not worth gaming — keep your local plan.",
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    tier: "Individual",
    category: "video",
    iconSlug: "youtube",
    monogram: "YT",
    brandColor: "#FF0000",
    prices: {
      IN: { monthly: 149, annual: 1490, currency: "INR" },
      US: { monthly: 13.99, annual: 139.99, currency: "USD" },
      UK: { monthly: 12.99, annual: null, currency: "GBP" },
      DE: { monthly: 12.99, annual: null, currency: "EUR" },
      CA: { monthly: 13.99, annual: null, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Billing follows your Google Play country, which you can change once per year and which requires an Indian payment method (and an India IP when switching). One of the biggest arbitrage wins — includes YouTube Music.",
    howTo: [
      "Google Play settings → change country to India (allowed once/year, needs India IP).",
      "Add Indian card/UPI as payment method.",
      "Subscribe to Premium at ₹149/mo — works globally.",
    ],
  },
  {
    id: "apple-tv-plus",
    name: "Apple TV+",
    tier: "Individual",
    category: "video",
    iconSlug: "appletv",
    monogram: "TV",
    brandColor: "#A6A6A6",
    prices: {
      IN: { monthly: 99, annual: 999, currency: "INR" },
      US: { monthly: 12.99, annual: 129, currency: "USD" },
      UK: { monthly: 9.99, annual: 99, currency: "GBP" },
      DE: { monthly: 9.99, annual: 99, currency: "EUR" },
      CA: { monthly: 12.99, annual: 129, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Same Apple ID region constraint as Apple Music. Catalog is near-identical worldwide (all Apple Originals), which makes it one of the cleanest video switches.",
  },
  {
    id: "disney-plus",
    name: "Disney+ / JioHotstar",
    tier: "Premium",
    category: "video",
    iconSlug: "hotstar",
    monogram: "D+",
    brandColor: "#0F6FFF",
    prices: {
      IN: { monthly: 299, annual: 1499, currency: "INR" },
      US: { monthly: 15.99, annual: 159.99, currency: "USD" },
      UK: { monthly: 12.99, annual: 129.9, currency: "GBP" },
      DE: { monthly: 11.99, annual: 119.9, currency: "EUR" },
      CA: { monthly: 15.99, annual: 159.99, currency: "CAD" },
    },
    hurdle: "high",
    geoBlocked: true,
    hurdleNotes:
      "In India, Disney content lives inside JioHotstar — a different app, account system and catalog that is geo-blocked outside India. Your Disney+ login won't carry over. Keep the local service.",
  },
  {
    id: "amazon-prime",
    name: "Amazon Prime",
    tier: "Prime (full)",
    category: "video",
    iconSlug: "primevideo",
    monogram: "P",
    brandColor: "#00A8E1",
    prices: {
      IN: { monthly: 299, annual: 1499, currency: "INR" },
      US: { monthly: 14.99, annual: 139, currency: "USD" },
      UK: { monthly: 8.99, annual: 95, currency: "GBP" },
      DE: { monthly: 8.99, annual: 89.9, currency: "EUR" },
      CA: { monthly: 9.99, annual: 99, currency: "CAD" },
    },
    hurdle: "high",
    geoBlocked: true,
    hurdleNotes:
      "Prime is tied to each country's marketplace (amazon.in vs amazon.com etc.). Indian Prime gives you Indian shipping and the Indian Video catalog — useless for deliveries abroad. Keep your local membership.",
  },

  // ───────────────────────── AI ─────────────────────────
  {
    id: "chatgpt-plus",
    name: "ChatGPT Plus",
    tier: "Plus",
    category: "ai",
    iconSlug: "openai",
    monogram: "GPT",
    brandColor: "#74AA9C",
    prices: {
      IN: { monthly: 1999, annual: null, currency: "INR" },
      US: { monthly: 20, annual: null, currency: "USD" },
      UK: { monthly: 20, annual: null, currency: "USD" },
      DE: { monthly: 20, annual: null, currency: "USD" },
      CA: { monthly: 20, annual: null, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes:
      "Globally priced at $20 — India actually pays slightly more after 18% GST. No arbitrage here; keep your local billing.",
    note: "India has a cheaper ChatGPT Go tier (₹399/mo) but it's feature-limited and India-only.",
  },
  {
    id: "claude-pro",
    name: "Claude Pro",
    tier: "Pro",
    category: "ai",
    iconSlug: "claude",
    monogram: "C",
    brandColor: "#D97757",
    prices: {
      IN: { monthly: 20, annual: 204, currency: "USD" },
      US: { monthly: 20, annual: 204, currency: "USD" },
      UK: { monthly: 20, annual: 204, currency: "USD" },
      DE: { monthly: 20, annual: 204, currency: "USD" },
      CA: { monthly: 20, annual: 204, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes:
      "Same USD price everywhere — no India discount exists. Pay locally, stay compliant, and grab the annual plan ($17/mo effective) if you're committed.",
  },
  {
    id: "google-ai-pro",
    name: "Google AI Pro",
    tier: "Gemini + 2TB",
    category: "ai",
    iconSlug: "googlegemini",
    monogram: "G",
    brandColor: "#8E75B2",
    prices: {
      IN: { monthly: 1950, annual: null, currency: "INR" },
      US: { monthly: 19.99, annual: null, currency: "USD" },
      UK: { monthly: 18.99, annual: null, currency: "GBP" },
      DE: { monthly: 21.99, annual: null, currency: "EUR" },
      CA: { monthly: 26.99, annual: null, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Roughly price-matched worldwide (India ₹1,950 ≈ $22). For most countries the saving is negligible or negative — keep local billing.",
  },
  {
    id: "perplexity-pro",
    name: "Perplexity Pro",
    tier: "Pro",
    category: "ai",
    iconSlug: "perplexity",
    monogram: "P",
    brandColor: "#20B8CD",
    prices: {
      IN: { monthly: 20, annual: 200, currency: "USD" },
      US: { monthly: 20, annual: 200, currency: "USD" },
      UK: { monthly: 20, annual: 200, currency: "USD" },
      DE: { monthly: 20, annual: 200, currency: "USD" },
      CA: { monthly: 20, annual: 200, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes:
      "Flat $20 globally. In India it's often bundled free with Airtel — worth checking if you keep an Indian number — but there's no card arbitrage.",
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    tier: "Pro",
    category: "ai",
    iconSlug: "githubcopilot",
    monogram: "GH",
    brandColor: "#8957E5",
    prices: {
      IN: { monthly: 10, annual: 100, currency: "USD" },
      US: { monthly: 10, annual: 100, currency: "USD" },
      UK: { monthly: 10, annual: 100, currency: "USD" },
      DE: { monthly: 10, annual: 100, currency: "USD" },
      CA: { monthly: 10, annual: 100, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Flat $10/mo worldwide. No regional pricing — nothing to optimize.",
  },
  {
    id: "cursor-pro",
    name: "Cursor",
    tier: "Pro",
    category: "ai",
    iconSlug: "cursor",
    monogram: "Cu",
    brandColor: "#5B8DEF",
    prices: {
      IN: { monthly: 20, annual: 192, currency: "USD" },
      US: { monthly: 20, annual: 192, currency: "USD" },
      UK: { monthly: 20, annual: 192, currency: "USD" },
      DE: { monthly: 20, annual: 192, currency: "USD" },
      CA: { monthly: 20, annual: 192, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Single global USD price. Keep local billing.",
  },
  {
    id: "lovable",
    name: "Lovable",
    tier: "Pro",
    category: "ai",
    iconSlug: "lovable",
    monogram: "L",
    brandColor: "#FF6B81",
    prices: {
      IN: { monthly: 25, annual: 252, currency: "USD" },
      US: { monthly: 25, annual: 252, currency: "USD" },
      UK: { monthly: 25, annual: 252, currency: "USD" },
      DE: { monthly: 25, annual: 252, currency: "USD" },
      CA: { monthly: 25, annual: 252, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Same price everywhere — no India-specific pricing exists. Pay locally.",
  },
  {
    id: "midjourney",
    name: "Midjourney",
    tier: "Basic",
    category: "ai",
    iconSlug: "midjourney",
    monogram: "MJ",
    brandColor: "#9CA3AF",
    prices: {
      IN: { monthly: 10, annual: 96, currency: "USD" },
      US: { monthly: 10, annual: 96, currency: "USD" },
      UK: { monthly: 10, annual: 96, currency: "USD" },
      DE: { monthly: 10, annual: 96, currency: "USD" },
      CA: { monthly: 10, annual: 96, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Flat global USD pricing. Nothing to optimize.",
  },

  // ───────────────────────── CLOUD & STORAGE ─────────────────────────
  {
    id: "google-one",
    name: "Google One",
    tier: "2TB",
    category: "cloud",
    iconSlug: "googledrive",
    monogram: "G1",
    brandColor: "#4285F4",
    prices: {
      IN: { monthly: 650, annual: 6500, currency: "INR" },
      US: { monthly: 9.99, annual: 99.99, currency: "USD" },
      UK: { monthly: 7.99, annual: 79.99, currency: "GBP" },
      DE: { monthly: 9.99, annual: 99.99, currency: "EUR" },
      CA: { monthly: 13.99, annual: 139.99, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Same Google Play country rule as YouTube Premium (one change per year, Indian payment method). Decent saving from the US/Canada; marginal from the UK.",
  },
  {
    id: "icloud-plus",
    name: "iCloud+",
    tier: "200GB",
    category: "cloud",
    iconSlug: "icloud",
    monogram: "iC",
    brandColor: "#3693F3",
    prices: {
      IN: { monthly: 219, annual: null, currency: "INR" },
      US: { monthly: 2.99, annual: null, currency: "USD" },
      UK: { monthly: 2.99, annual: null, currency: "GBP" },
      DE: { monthly: 2.99, annual: null, currency: "EUR" },
      CA: { monthly: 3.99, annual: null, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Small absolute saving (₹30–40/mo from the US) against the pain of an Apple ID region change. Generally not worth switching for storage alone.",
  },
  {
    id: "microsoft-365",
    name: "Microsoft 365",
    tier: "Personal",
    category: "cloud",
    iconSlug: "microsoft365",
    monogram: "M",
    brandColor: "#EB3C00",
    prices: {
      IN: { monthly: 489, annual: 4899, currency: "INR" },
      US: { monthly: 9.99, annual: 99.99, currency: "USD" },
      UK: { monthly: 8.49, annual: 84.99, currency: "GBP" },
      DE: { monthly: 10, annual: 99, currency: "EUR" },
      CA: { monthly: 10.99, annual: 109, currency: "CAD" },
    },
    hurdle: "low",
    geoBlocked: false,
    hurdleNotes:
      "One of the easiest switches: buy a subscription (or activation key) from the Microsoft India store or Indian retailers with an Indian card, redeem on your existing account, use anywhere.",
    howTo: [
      "Buy M365 Personal from microsoft.com/en-in (Indian card) or an Indian retailer key.",
      "Redeem on your Microsoft account.",
      "Sign in on your devices abroad — no restrictions.",
    ],
  },
  {
    id: "dropbox",
    name: "Dropbox",
    tier: "Plus 2TB",
    category: "cloud",
    iconSlug: "dropbox",
    monogram: "D",
    brandColor: "#0061FF",
    prices: {
      IN: { monthly: 11.99, annual: 119.88, currency: "USD" },
      US: { monthly: 11.99, annual: 119.88, currency: "USD" },
      UK: { monthly: 11.99, annual: 119.88, currency: "USD" },
      DE: { monthly: 11.99, annual: 119.88, currency: "USD" },
      CA: { monthly: 11.99, annual: 119.88, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Effectively uniform USD pricing worldwide. Nothing to optimize.",
  },

  // ───────────────────────── TOOLS ─────────────────────────
  {
    id: "canva-pro",
    name: "Canva",
    tier: "Pro",
    category: "tools",
    iconSlug: "canva",
    monogram: "Ca",
    brandColor: "#00C4CC",
    prices: {
      IN: { monthly: 499, annual: 3999, currency: "INR" },
      US: { monthly: 15, annual: 120, currency: "USD" },
      UK: { monthly: 12.99, annual: 99.99, currency: "GBP" },
      DE: { monthly: 11.99, annual: 109.99, currency: "EUR" },
      CA: { monthly: 18.99, annual: 149.99, currency: "CAD" },
    },
    hurdle: "low",
    geoBlocked: false,
    hurdleNotes:
      "Canva prices by account region and accepts Indian cards without fuss. One of the cleanest big-percentage switches for a tool you use everywhere.",
    howTo: [
      "Set account region/billing to India (or sign up with an India IP).",
      "Pay with an Indian card or UPI.",
      "Use the same account globally.",
    ],
  },
  {
    id: "adobe-cc",
    name: "Adobe Creative Cloud",
    tier: "All Apps",
    category: "tools",
    iconSlug: "adobecreativecloud",
    monogram: "Ae",
    brandColor: "#DA1F26",
    prices: {
      IN: { monthly: 4230, annual: 50760, currency: "INR" },
      US: { monthly: 59.99, annual: 659.88, currency: "USD" },
      UK: { monthly: 56.98, annual: 626.71, currency: "GBP" },
      DE: { monthly: 67.01, annual: 737.11, currency: "EUR" },
      CA: { monthly: 69.99, annual: 769.89, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "Adobe ties plans to the store country of your Adobe ID; switching means cancelling (watch the early-termination fee) and re-subscribing via adobe.com/in with an Indian card. Savings are modest from the US, better from Germany/Canada.",
  },
  {
    id: "notion",
    name: "Notion",
    tier: "Plus",
    category: "tools",
    iconSlug: "notion",
    monogram: "N",
    brandColor: "#9CA3AF",
    prices: {
      IN: { monthly: 12, annual: 120, currency: "USD" },
      US: { monthly: 12, annual: 120, currency: "USD" },
      UK: { monthly: 12, annual: 120, currency: "USD" },
      DE: { monthly: 12, annual: 120, currency: "USD" },
      CA: { monthly: 12, annual: 120, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Global USD pricing. The annual plan ($10/mo effective) is the only discount lever.",
  },
  {
    id: "1password",
    name: "1Password",
    tier: "Individual",
    category: "tools",
    iconSlug: "1password",
    monogram: "1P",
    brandColor: "#3B66BC",
    prices: {
      IN: { monthly: 2.99, annual: 35.88, currency: "USD" },
      US: { monthly: 2.99, annual: 35.88, currency: "USD" },
      UK: { monthly: 2.99, annual: 35.88, currency: "USD" },
      DE: { monthly: 2.99, annual: 35.88, currency: "USD" },
      CA: { monthly: 2.99, annual: 35.88, currency: "USD" },
    },
    hurdle: "none",
    geoBlocked: false,
    hurdleNotes: "Uniform USD pricing everywhere. Nothing to optimize.",
  },
  {
    id: "x-premium",
    name: "X Premium",
    tier: "Premium",
    category: "tools",
    iconSlug: "x",
    monogram: "X",
    brandColor: "#9CA3AF",
    prices: {
      IN: { monthly: 650, annual: 6800, currency: "INR" },
      US: { monthly: 8, annual: 84, currency: "USD" },
      UK: { monthly: 9.6, annual: 100.8, currency: "GBP" },
      DE: { monthly: 9.52, annual: 99.96, currency: "EUR" },
      CA: { monthly: 10, annual: 105, currency: "CAD" },
    },
    hurdle: "low",
    geoBlocked: false,
    hurdleNotes:
      "Pricing follows your billing country. The India price is near-parity with the US after conversion — only UK/EU/CA users see a meaningful gap.",
  },

  // ───────────────────────── PROFESSIONAL ─────────────────────────
  {
    id: "linkedin-career",
    name: "LinkedIn Premium",
    tier: "Career",
    category: "professional",
    iconSlug: "linkedin",
    monogram: "in",
    brandColor: "#0A66C2",
    prices: {
      IN: { monthly: 1567, annual: 11567, currency: "INR" },
      US: { monthly: 39.99, annual: 239.88, currency: "USD" },
      UK: { monthly: 29.99, annual: 239.88, currency: "GBP" },
      DE: { monthly: 34.99, annual: 251.88, currency: "EUR" },
      CA: { monthly: 39.99, annual: 251.88, currency: "CAD" },
    },
    hurdle: "medium",
    geoBlocked: false,
    hurdleNotes:
      "LinkedIn quotes prices based on billing country/IP at checkout. Subscribing while in India (or via the Indian app store with an Indian card) locks the lower rate; features are identical worldwide.",
    howTo: [
      "Cancel your current Premium cycle.",
      "On your next India trip (or via Indian app-store billing), re-subscribe with an Indian card.",
      "Same account, same features, Indian rate.",
    ],
  },
  {
    id: "coursera-plus",
    name: "Coursera Plus",
    tier: "Annual",
    category: "professional",
    iconSlug: "coursera",
    monogram: "Co",
    brandColor: "#0056D2",
    prices: {
      IN: { monthly: 4117, annual: 27540, currency: "INR" },
      US: { monthly: 59, annual: 399, currency: "USD" },
      UK: { monthly: 59, annual: 399, currency: "USD" },
      DE: { monthly: 59, annual: 399, currency: "USD" },
      CA: { monthly: 59, annual: 399, currency: "USD" },
    },
    hurdle: "low",
    geoBlocked: false,
    hurdleNotes:
      "Coursera applies regional pricing at checkout based on location/billing. Indian regional pricing is meaningfully cheaper on the annual plan; certificates are identical.",
  },
];
