import type { CountryCode } from "./countries";

export type Category = "music" | "video" | "ai" | "cloud" | "tools" | "professional";

export type Hurdle = "none" | "low" | "medium" | "high";

/**
 * How you would move billing to India for this service. Drives the action plan.
 *  - store-region : change Google Play / app-store country (needs India IP + Indian payment)
 *  - account-region: change Apple ID / Adobe account region (cancel + re-subscribe)
 *  - web-billing  : price follows billing country / IP at web checkout
 *  - key-redeem   : buy an Indian subscription/key and redeem on your account
 *  - none         : single global price — nothing to switch
 *  - geo          : actively geo-blocked or tied to local benefits — don't switch
 */
export type SwitchMethod = "store-region" | "account-region" | "web-billing" | "key-redeem" | "none" | "geo";

export interface PricePoint {
  /** Monthly plan price in `currency`. null = no monthly plan offered. */
  monthly: number | null;
  /** Annual plan price in `currency`. null = no annual plan (monthly x12 estimated). */
  annual: number | null;
  currency: string;
}

/** A sub-class / tier of a subscription (e.g. Individual, Family, 2TB). */
export interface Plan {
  id: string;
  label: string;
  /** Optional one-line descriptor shown under the tier. */
  blurb?: string;
  /** Tier sold only in India (no equivalent in other markets). */
  indiaOnly?: boolean;
  /** Caveat surfaced as a flag, e.g. usage caps or reduced quality. */
  limitation?: string;
  prices: Partial<Record<CountryCode, PricePoint>>;
}

export interface Service {
  id: string;
  name: string;
  category: Category;
  /** simple-icons slug used by BrandIcon (falls back to monogram) */
  iconSlug: string;
  monogram: string;
  brandColor: string;
  hurdle: Hurdle;
  /** Actively geo-blocked or regionally tied — switching is not worth it */
  geoBlocked: boolean;
  switchMethod: SwitchMethod;
  hurdleNotes: string;
  howTo?: string[];
  note?: string;
  /** Tiers / sub-classes. The first entry is the default. */
  plans: Plan[];
}

export const CATEGORY_META: Record<Category, { label: string; description: string }> = {
  music: { label: "Music", description: "Audio streaming" },
  video: { label: "Video", description: "Video streaming & OTT" },
  ai: { label: "AI", description: "AI assistants, models & dev tools" },
  cloud: { label: "Cloud & Storage", description: "Cloud storage & office suites" },
  tools: { label: "Tools", description: "Design & productivity tools" },
  professional: { label: "Professional", description: "Career & networking" },
};

export const SWITCH_METHOD_META: Record<
  SwitchMethod,
  { label: string; summary: string; steps: string[]; needsIndiaIP: boolean }
> = {
  "store-region": {
    label: "Change your app-store country",
    summary: "Google Play / Play Store billing follows your account country, changeable once a year.",
    needsIndiaIP: true,
    steps: [
      "Set this up while you're in India — an Indian IP address is required at the moment you switch the country.",
      "Google Play → Account → Country & profiles → add India. You'll need an Indian payment method on file.",
      "Add an Indian debit/credit card or UPI as the payment method.",
      "Subscribe at Indian pricing. It keeps working globally afterwards.",
    ],
  },
  "account-region": {
    label: "Switch your Apple ID / account region",
    summary: "Apple & Adobe tie pricing to the account's store region; changing it requires a reset.",
    needsIndiaIP: false,
    steps: [
      "Cancel active subscriptions on the account and spend any remaining store credit.",
      "Settings → your name → Media & Purchases → View Account → Country/Region → India (needs an Indian address + payment method). For Adobe, subscribe via adobe.com/in.",
      "Add an Indian card, or top up Apple balance via Indian methods.",
      "Sign back in and subscribe at the Indian price.",
    ],
  },
  "web-billing": {
    label: "Set your billing country at web checkout",
    summary: "Price is decided by your billing country at sign-up, so set it up from India.",
    needsIndiaIP: true,
    steps: [
      "Subscribe while you're in India — an Indian IP address is required so checkout reads an Indian location.",
      "Set your account / billing country to India in profile settings.",
      "Pay with an Indian card or UPI.",
      "Same account and features — just billed at the Indian rate.",
    ],
  },
  "key-redeem": {
    label: "Buy an Indian subscription key",
    summary: "No location needed — purchase from the Indian store and redeem on your existing account.",
    needsIndiaIP: false,
    steps: [
      "Buy the subscription (or an activation key) from the Indian store, e.g. microsoft.com/en-in, or a trusted Indian retailer.",
      "Pay with an Indian card or UPI.",
      "Redeem the key on your existing account.",
      "Use it anywhere with no restrictions.",
    ],
  },
  none: {
    label: "No action — globally priced",
    summary: "This service costs the same everywhere; there's nothing to optimize.",
    needsIndiaIP: false,
    steps: [],
  },
  geo: {
    label: "Keep local — geo-blocked",
    summary: "Actively region-enforced or tied to local benefits; switching breaks it or violates terms.",
    needsIndiaIP: false,
    steps: [],
  },
};

export const PRICES_LAST_VERIFIED = "June 2026";

const INR = (monthly: number | null, annual: number | null = null): PricePoint => ({ monthly, annual, currency: "INR" });
const USD = (monthly: number | null, annual: number | null = null): PricePoint => ({ monthly, annual, currency: "USD" });
const GBP = (monthly: number | null, annual: number | null = null): PricePoint => ({ monthly, annual, currency: "GBP" });
const EUR = (monthly: number | null, annual: number | null = null): PricePoint => ({ monthly, annual, currency: "EUR" });
const CAD = (monthly: number | null, annual: number | null = null): PricePoint => ({ monthly, annual, currency: "CAD" });

/**
 * Indicative published list prices (June 2026). The first plan in each list is
 * the default. Always re-verify on the provider's site before switching.
 */
export const SERVICES: Service[] = [
  // ───────────────────────── MUSIC ─────────────────────────
  {
    id: "spotify",
    name: "Spotify",
    category: "music",
    iconSlug: "spotify",
    monogram: "S",
    brandColor: "#1DB954",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "store-region",
    hurdleNotes:
      "Account country must match your payment method. Switching to India needs an Indian card/UPI and an Indian IP at the moment of switching. Playback then works worldwide.",
    howTo: [
      "Open Spotify Account settings → change country to India (needs an India IP at the moment).",
      "Add an Indian payment method (UPI, Indian card).",
      "Subscribe to Premium at Indian pricing — listen from anywhere.",
    ],
    note: "India also offers cheap prepaid day/week/month packs with no auto-renewal.",
    plans: [
      {
        id: "individual",
        label: "Individual",
        blurb: "1 account",
        prices: { IN: INR(119, 1189), US: USD(11.99), UK: GBP(11.99), DE: EUR(10.99), CA: CAD(11.99) },
      },
      {
        id: "duo",
        label: "Duo",
        blurb: "2 accounts",
        prices: { IN: INR(149, 1499), US: USD(16.99), UK: GBP(16.99), DE: EUR(14.99), CA: CAD(16.99) },
      },
      {
        id: "family",
        label: "Family",
        blurb: "up to 6",
        prices: { IN: INR(179, 1799), US: USD(19.99), UK: GBP(19.99), DE: EUR(17.99), CA: CAD(20.99) },
      },
    ],
  },
  {
    id: "apple-music",
    name: "Apple Music",
    category: "music",
    iconSlug: "applemusic",
    monogram: "AM",
    brandColor: "#FA243C",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Tied to your Apple ID region. Changing region means cancelling subscriptions, spending store credit and adding an Indian payment method. Many NRIs keep a second India Apple ID for media.",
    plans: [
      {
        id: "individual",
        label: "Individual",
        prices: { IN: INR(99, 999), US: USD(10.99, 109), UK: GBP(10.99, 109), DE: EUR(10.99, 109), CA: CAD(10.99, 109) },
      },
      {
        id: "family",
        label: "Family",
        blurb: "up to 6",
        prices: { IN: INR(149, 1499), US: USD(16.99, 169), UK: GBP(16.99, 169), DE: EUR(16.99, 169), CA: CAD(16.99, 169) },
      },
    ],
  },

  // ───────────────────────── VIDEO ─────────────────────────
  {
    id: "netflix",
    name: "Netflix",
    category: "video",
    iconSlug: "netflix",
    monogram: "N",
    brandColor: "#E50914",
    hurdle: "high",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Significant savings but a high-effort switch. You need to cancel your current plan, create a new account with an Indian payment method and Indian IP/VPN, then log back in. Indian catalog differs from US/UK — check your must-watch shows first. Once on Indian billing it stays as long as you pay from an Indian card.",
    plans: [
      {
        id: "standard",
        label: "Standard",
        blurb: "1080p · 2 screens · no HDR",
        prices: { IN: INR(499), US: USD(19.99), UK: GBP(12.99), DE: EUR(13.99), CA: CAD(22.99) },
      },
      {
        id: "standard-ads",
        label: "Standard with Ads",
        blurb: "1080p · 2 screens · ads · no HDR",
        prices: { IN: INR(499), US: USD(8.99), UK: GBP(5.99), DE: EUR(4.99), CA: CAD(7.99) },
      },
      {
        id: "premium",
        label: "Premium",
        blurb: "4K UHD · 4 screens · HDR · Dolby Vision · Spatial Audio",
        prices: { IN: INR(649), US: USD(26.99), UK: GBP(18.99), DE: EUR(19.99), CA: CAD(29.99) },
      },
      {
        id: "basic",
        label: "Basic",
        blurb: "720p HD · 1 screen · TV + phone",
        indiaOnly: true,
        limitation: "India-only tier — 720p, 1 screen, no downloads. No equivalent abroad.",
        prices: { IN: INR(199) },
      },
      {
        id: "mobile",
        label: "Mobile",
        blurb: "480p · 1 screen · phone/tablet only",
        indiaOnly: true,
        limitation: "India-only tier — 480p, phone/tablet only, single device. No equivalent abroad.",
        prices: { IN: INR(149) },
      },
    ],
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    category: "video",
    iconSlug: "youtube",
    monogram: "YT",
    brandColor: "#FF0000",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "store-region",
    hurdleNotes:
      "Billing follows your Google Play country (changeable once a year, needs an Indian payment method and an Indian IP when switching). One of the biggest arbitrage wins — includes YouTube Music.",
    plans: [
      {
        id: "individual",
        label: "Individual",
        prices: { IN: INR(149, 1490), US: USD(13.99, 139.99), UK: GBP(12.99), DE: EUR(12.99), CA: CAD(13.99) },
      },
      {
        id: "family",
        label: "Family",
        blurb: "up to 5",
        prices: { IN: INR(299), US: USD(22.99), UK: GBP(19.99), DE: EUR(17.99), CA: CAD(22.99) },
      },
    ],
  },
  {
    id: "apple-tv-plus",
    name: "Apple TV+",
    category: "video",
    iconSlug: "appletv",
    monogram: "TV",
    brandColor: "#A6A6A6",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Same Apple ID region constraint as Apple Music. Catalog is near-identical worldwide (all Apple Originals), making it one of the cleanest video switches.",
    plans: [
      {
        id: "standard",
        label: "Individual",
        prices: { IN: INR(99, 999), US: USD(12.99, 129), UK: GBP(9.99, 99), DE: EUR(9.99, 99), CA: CAD(12.99, 129) },
      },
    ],
  },
  {
    id: "disney-plus",
    name: "Disney+ / JioHotstar",
    category: "video",
    iconSlug: "disneyplus",
    monogram: "D+",
    brandColor: "#0F6FFF",
    hurdle: "high",
    geoBlocked: true,
    switchMethod: "geo",
    hurdleNotes:
      "Abroad, Disney+ (or Hotstar) is a completely separate subscription from India's JioHotstar — a different app, account, catalog and billing. The India plan is geo-blocked outside India and won't work abroad, and your overseas Disney+ login won't access JioHotstar. You'd be paying for two unrelated services, so keep the local one.",
    plans: [
      {
        id: "premium",
        label: "Premium",
        prices: { IN: INR(299, 1499), US: USD(15.99, 159.99), UK: GBP(12.99, 129.9), DE: EUR(11.99, 119.9), CA: CAD(15.99, 159.99) },
      },
    ],
  },
  {
    id: "amazon-prime",
    name: "Amazon Prime",
    category: "video",
    iconSlug: "primevideo",
    monogram: "P",
    brandColor: "#00A8E1",
    hurdle: "high",
    geoBlocked: true,
    switchMethod: "geo",
    hurdleNotes:
      "Prime is tied to each country's marketplace (amazon.in vs amazon.com). Indian Prime gives Indian shipping and the Indian Video catalog — useless for deliveries abroad. Keep your local membership.",
    plans: [
      {
        id: "prime",
        label: "Prime",
        blurb: "full membership",
        prices: { IN: INR(299, 1499), US: USD(14.99, 139), UK: GBP(8.99, 95), DE: EUR(8.99, 89.9), CA: CAD(9.99, 99) },
      },
    ],
  },

  // ───────────────────────── AI ─────────────────────────
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "ai",
    iconSlug: "openai",
    monogram: "GPT",
    brandColor: "#74AA9C",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Plus is globally priced at $20 — India pays slightly more after 18% GST. No arbitrage; keep your local billing.",
    note: "India's ChatGPT Go tier (₹399/mo) is far cheaper than Plus, but it's feature-limited and sold only in India.",
    plans: [
      {
        id: "plus",
        label: "Plus",
        prices: { IN: INR(1999), US: USD(20), UK: USD(20), DE: USD(20), CA: USD(20) },
      },
      {
        id: "go",
        label: "Go",
        blurb: "India value tier",
        indiaOnly: true,
        limitation: "India-only tier with lower message/tool limits than Plus. Not offered in your country.",
        prices: { IN: INR(399) },
      },
      {
        id: "pro",
        label: "Pro",
        blurb: "200/mo equivalent",
        prices: { IN: USD(200), US: USD(200), UK: USD(200), DE: USD(200), CA: USD(200) },
      },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    category: "ai",
    iconSlug: "claude",
    monogram: "C",
    brandColor: "#D97757",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Same USD price everywhere — no India discount exists. Pay locally, stay compliant, and take the annual plan ($17/mo effective on Pro) if you're committed.",
    plans: [
      {
        id: "pro",
        label: "Pro",
        prices: { IN: USD(20, 204), US: USD(20, 204), UK: USD(20, 204), DE: USD(20, 204), CA: USD(20, 204) },
      },
      {
        id: "max5",
        label: "Max 5×",
        prices: { IN: USD(100), US: USD(100), UK: USD(100), DE: USD(100), CA: USD(100) },
      },
      {
        id: "max20",
        label: "Max 20×",
        prices: { IN: USD(200), US: USD(200), UK: USD(200), DE: USD(200), CA: USD(200) },
      },
    ],
  },
  {
    id: "google-ai",
    name: "Google AI",
    category: "ai",
    iconSlug: "googlegemini",
    monogram: "G",
    brandColor: "#8E75B2",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "store-region",
    hurdleNotes:
      "Roughly price-matched worldwide (India Pro ₹1,950 ≈ $22). For most countries the saving is negligible or negative on Pro; the Ultra tier has wider gaps.",
    plans: [
      {
        id: "pro",
        label: "Pro",
        blurb: "Gemini + 2TB",
        prices: { IN: INR(1950), US: USD(19.99), UK: GBP(18.99), DE: EUR(21.99), CA: CAD(26.99) },
      },
      {
        id: "ultra",
        label: "Ultra",
        blurb: "Gemini + 30TB",
        prices: { IN: INR(24500), US: USD(249.99), UK: GBP(234.99), DE: EUR(274.99), CA: CAD(349.99) },
      },
    ],
  },
  {
    id: "perplexity",
    name: "Perplexity",
    category: "ai",
    iconSlug: "perplexity",
    monogram: "P",
    brandColor: "#20B8CD",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Flat $20 globally. In India it's often bundled free with Airtel — worth checking if you keep an Indian number — but there's no card arbitrage.",
    plans: [{ id: "pro", label: "Pro", prices: { IN: USD(20, 200), US: USD(20, 200), UK: USD(20, 200), DE: USD(20, 200), CA: USD(20, 200) } }],
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "ai",
    iconSlug: "githubcopilot",
    monogram: "GH",
    brandColor: "#8957E5",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Flat USD pricing worldwide. No regional pricing — nothing to optimize.",
    plans: [
      { id: "pro", label: "Pro", prices: { IN: USD(10, 100), US: USD(10, 100), UK: USD(10, 100), DE: USD(10, 100), CA: USD(10, 100) } },
      { id: "pro-plus", label: "Pro+", prices: { IN: USD(39, 390), US: USD(39, 390), UK: USD(39, 390), DE: USD(39, 390), CA: USD(39, 390) } },
    ],
  },
  {
    id: "cursor",
    name: "Cursor",
    category: "ai",
    iconSlug: "cursor",
    monogram: "Cu",
    brandColor: "#5B8DEF",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Single global USD price. Keep local billing.",
    plans: [
      { id: "pro", label: "Pro", prices: { IN: USD(20, 192), US: USD(20, 192), UK: USD(20, 192), DE: USD(20, 192), CA: USD(20, 192) } },
      { id: "ultra", label: "Ultra", prices: { IN: USD(200), US: USD(200), UK: USD(200), DE: USD(200), CA: USD(200) } },
    ],
  },
  {
    id: "lovable",
    name: "Lovable",
    category: "ai",
    iconSlug: "lovable",
    monogram: "L",
    brandColor: "#FF6B81",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Same price everywhere — no India-specific pricing exists. Pay locally.",
    plans: [
      { id: "pro", label: "Pro", prices: { IN: USD(25, 252), US: USD(25, 252), UK: USD(25, 252), DE: USD(25, 252), CA: USD(25, 252) } },
      { id: "business", label: "Business", prices: { IN: USD(50, 504), US: USD(50, 504), UK: USD(50, 504), DE: USD(50, 504), CA: USD(50, 504) } },
    ],
  },
  {
    id: "midjourney",
    name: "Midjourney",
    category: "ai",
    iconSlug: "midjourney",
    monogram: "MJ",
    brandColor: "#4945FF",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Flat global USD pricing across tiers. Nothing to optimize.",
    plans: [
      { id: "basic", label: "Basic", prices: { IN: USD(10, 96), US: USD(10, 96), UK: USD(10, 96), DE: USD(10, 96), CA: USD(10, 96) } },
      { id: "standard", label: "Standard", prices: { IN: USD(30, 288), US: USD(30, 288), UK: USD(30, 288), DE: USD(30, 288), CA: USD(30, 288) } },
      { id: "pro", label: "Pro", prices: { IN: USD(60, 576), US: USD(60, 576), UK: USD(60, 576), DE: USD(60, 576), CA: USD(60, 576) } },
    ],
  },

  {
    id: "grok",
    name: "Grok (SuperGrok)",
    category: "ai",
    iconSlug: "x",
    monogram: "Gk",
    brandColor: "#000000",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Flat global USD pricing — SuperGrok is $30/mo or $300/yr regardless of location. Also bundled inside X Premium+ ($22/mo), which adds X's social features. No India arbitrage available.",
    note: "Grok Heavy (unlimited reasoning) is available as an add-on at higher tiers. Access via grok.com or the X app.",
    plans: [
      { id: "supergrok", label: "SuperGrok", prices: { IN: USD(30, 300), US: USD(30, 300), UK: USD(30, 300), DE: USD(30, 300), CA: USD(30, 300) } },
      { id: "supergrok-heavy", label: "SuperGrok Heavy", prices: { IN: USD(50, 500), US: USD(50, 500), UK: USD(50, 500), DE: USD(50, 500), CA: USD(50, 500) } },
    ],
  },
  {
    id: "kimi",
    name: "Kimi AI",
    category: "ai",
    iconSlug: "moonshot",
    monogram: "Ki",
    brandColor: "#1A6EFF",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Globally priced in USD. Kimi's free tier is unusually generous (long context, no hard message cap). The paid tier mainly removes rate limits and adds priority access. Worth trying the free tier before subscribing.",
    note: "Kimi's headline feature is its 2 million token context window — the longest available in any consumer AI product as of mid-2026. Strong for document analysis and research tasks.",
    plans: [
      { id: "pro", label: "Pro", prices: { IN: USD(9.99, 99.99), US: USD(9.99, 99.99), UK: USD(9.99, 99.99), DE: USD(9.99, 99.99), CA: USD(9.99, 99.99) } },
    ],
  },

  // ───────────────────────── CLOUD & STORAGE ─────────────────────────
  {
    id: "google-one",
    name: "Google One",
    category: "cloud",
    iconSlug: "google",
    monogram: "G1",
    brandColor: "#4285F4",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "store-region",
    hurdleNotes:
      "Same Google Play country rule as YouTube Premium (one change per year, Indian payment method). Decent saving from the US/Canada; marginal from the UK.",
    plans: [
      { id: "100gb", label: "100 GB", prices: { IN: INR(130, 1300), US: USD(1.99, 19.99), UK: GBP(1.59, 15.99), DE: EUR(1.99, 19.99), CA: CAD(2.79, 27.99) } },
      { id: "200gb", label: "200 GB", prices: { IN: INR(210, 2100), US: USD(2.99, 29.99), UK: GBP(2.49, 24.99), DE: EUR(2.99, 29.99), CA: CAD(4.29, 42.99) } },
      { id: "2tb", label: "2 TB", prices: { IN: INR(650, 6500), US: USD(9.99, 99.99), UK: GBP(7.99, 79.99), DE: EUR(9.99, 99.99), CA: CAD(13.99, 139.99) } },
    ],
  },
  {
    id: "icloud",
    name: "iCloud+",
    category: "cloud",
    iconSlug: "icloud",
    monogram: "iC",
    brandColor: "#3693F3",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Small absolute saving against the pain of an Apple ID region change. Generally not worth switching for storage alone.",
    plans: [
      { id: "50gb", label: "50 GB", prices: { IN: INR(75), US: USD(0.99), UK: GBP(0.99), DE: EUR(0.99), CA: CAD(1.29) } },
      { id: "200gb", label: "200 GB", prices: { IN: INR(219), US: USD(2.99), UK: GBP(2.99), DE: EUR(2.99), CA: CAD(3.99) } },
      { id: "2tb", label: "2 TB", prices: { IN: INR(749), US: USD(9.99), UK: GBP(8.99), DE: EUR(9.99), CA: CAD(12.99) } },
    ],
  },
  {
    id: "microsoft-365",
    name: "Microsoft 365",
    category: "cloud",
    iconSlug: "microsoft",
    monogram: "M",
    brandColor: "#EB3C00",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "key-redeem",
    hurdleNotes:
      "One of the easiest switches: buy a subscription or activation key from the Microsoft India store or an Indian retailer with an Indian card, redeem on your account, use anywhere.",
    plans: [
      { id: "personal", label: "Personal", blurb: "1 person", prices: { IN: INR(489, 4899), US: USD(9.99, 99.99), UK: GBP(8.49, 84.99), DE: EUR(10, 99), CA: CAD(10.99, 109) } },
      { id: "family", label: "Family", blurb: "up to 6", prices: { IN: INR(619, 6199), US: USD(12.99, 129.99), UK: GBP(10.99, 109.99), DE: EUR(13, 129), CA: CAD(13.99, 139) } },
    ],
  },
  {
    id: "dropbox",
    name: "Dropbox",
    category: "cloud",
    iconSlug: "dropbox",
    monogram: "D",
    brandColor: "#0061FF",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Effectively uniform USD pricing worldwide. Nothing to optimize.",
    plans: [
      { id: "plus", label: "Plus", blurb: "2 TB", prices: { IN: USD(11.99, 119.88), US: USD(11.99, 119.88), UK: USD(11.99, 119.88), DE: USD(11.99, 119.88), CA: USD(11.99, 119.88) } },
      { id: "professional", label: "Professional", blurb: "3 TB", prices: { IN: USD(19.99, 199.99), US: USD(19.99, 199.99), UK: USD(19.99, 199.99), DE: USD(19.99, 199.99), CA: USD(19.99, 199.99) } },
    ],
  },

  {
    id: "proton",
    name: "Proton",
    category: "cloud",
    iconSlug: "proton",
    monogram: "Pr",
    brandColor: "#6D4AFF",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes:
      "Proton prices globally in USD/EUR — no India-specific tier. Unlimited bundle ($9.99/mo) bundles Mail+, VPN, Drive (500 GB), Pass and Calendar. No arbitrage possible, but the Unlimited plan is strong value compared to buying VPN + storage separately.",
    note: "Proton's privacy model (end-to-end encrypted, Swiss jurisdiction) is the main differentiator. Pricing is identical worldwide.",
    plans: [
      {
        id: "mail-plus",
        label: "Mail Plus",
        blurb: "15 GB mail",
        prices: { IN: USD(3.99, 47.88), US: USD(3.99, 47.88), UK: USD(3.99, 47.88), DE: USD(3.99, 47.88), CA: USD(3.99, 47.88) },
      },
      {
        id: "vpn-plus",
        label: "VPN Plus",
        blurb: "Proton VPN only",
        prices: { IN: USD(9.99, 71.88), US: USD(9.99, 71.88), UK: USD(9.99, 71.88), DE: USD(9.99, 71.88), CA: USD(9.99, 71.88) },
      },
      {
        id: "unlimited",
        label: "Unlimited",
        blurb: "Mail+VPN+Drive+Pass",
        prices: { IN: USD(9.99, 107.88), US: USD(9.99, 107.88), UK: USD(9.99, 107.88), DE: USD(9.99, 107.88), CA: USD(9.99, 107.88) },
      },
    ],
  },

  // ───────────────────────── TOOLS ─────────────────────────
  {
    id: "canva",
    name: "Canva",
    category: "tools",
    iconSlug: "canva",
    monogram: "Ca",
    brandColor: "#00C4CC",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Canva prices by account region and accepts Indian cards without fuss. One of the cleanest big-percentage switches for a tool you use everywhere.",
    plans: [
      { id: "pro", label: "Pro", blurb: "1 person", prices: { IN: INR(499, 3999), US: USD(15, 120), UK: GBP(12.99, 99.99), DE: EUR(11.99, 109.99), CA: CAD(18.99, 149.99) } },
      { id: "teams", label: "Teams", blurb: "per person", prices: { IN: INR(400), US: USD(10), UK: GBP(8.5), DE: EUR(9), CA: CAD(12.5) } },
    ],
  },
  {
    id: "adobe-cc",
    name: "Adobe Creative Cloud",
    category: "tools",
    iconSlug: "adobecreativecloud",
    monogram: "Ae",
    brandColor: "#DA1F26",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Adobe ties plans to the store country of your Adobe ID; switching means cancelling (watch the early-termination fee) and re-subscribing via adobe.com/in with an Indian card.",
    plans: [
      { id: "photography", label: "Photography", blurb: "Lightroom + PS", prices: { IN: INR(1675), US: USD(19.99), UK: GBP(19.97), DE: EUR(23.79), CA: CAD(26.49) } },
      { id: "all-apps", label: "All Apps", prices: { IN: INR(4230, 50760), US: USD(59.99, 659.88), UK: GBP(56.98, 626.71), DE: EUR(67.01, 737.11), CA: CAD(69.99, 769.89) } },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    category: "tools",
    iconSlug: "notion",
    monogram: "N",
    brandColor: "#0F0F0F",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Global USD pricing. The annual plan is the only discount lever.",
    plans: [
      { id: "plus", label: "Plus", prices: { IN: USD(12, 120), US: USD(12, 120), UK: USD(12, 120), DE: USD(12, 120), CA: USD(12, 120) } },
      { id: "business", label: "Business", prices: { IN: USD(24, 240), US: USD(24, 240), UK: USD(24, 240), DE: USD(24, 240), CA: USD(24, 240) } },
    ],
  },
  {
    id: "1password",
    name: "1Password",
    category: "tools",
    iconSlug: "1password",
    monogram: "1P",
    brandColor: "#3B66BC",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Uniform USD pricing everywhere. Nothing to optimize.",
    plans: [
      { id: "individual", label: "Individual", prices: { IN: USD(2.99, 35.88), US: USD(2.99, 35.88), UK: USD(2.99, 35.88), DE: USD(2.99, 35.88), CA: USD(2.99, 35.88) } },
      { id: "families", label: "Families", blurb: "up to 5", prices: { IN: USD(4.99, 59.88), US: USD(4.99, 59.88), UK: USD(4.99, 59.88), DE: USD(4.99, 59.88), CA: USD(4.99, 59.88) } },
    ],
  },
  {
    id: "x-premium",
    name: "X Premium",
    category: "tools",
    iconSlug: "x",
    monogram: "X",
    brandColor: "#0F0F0F",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Pricing follows your billing country. India is near-parity with the US after conversion on Premium; UK/EU/CA users see a bigger gap, especially on Premium+.",
    plans: [
      { id: "basic", label: "Basic", prices: { IN: INR(243), US: USD(3), UK: GBP(2.8), DE: EUR(2.8), CA: CAD(4) } },
      { id: "premium", label: "Premium", prices: { IN: INR(650, 6800), US: USD(8, 84), UK: GBP(9.6, 100.8), DE: EUR(9.52, 99.96), CA: CAD(10, 105) } },
      { id: "premium-plus", label: "Premium+", prices: { IN: INR(1750), US: USD(22, 229), UK: GBP(20.4), DE: EUR(21), CA: CAD(28) } },
    ],
  },

  // ───────────────────────── PROFESSIONAL ─────────────────────────
  {
    id: "linkedin",
    name: "LinkedIn Premium",
    category: "professional",
    iconSlug: "linkedin",
    monogram: "in",
    brandColor: "#0A66C2",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "LinkedIn quotes prices based on billing country/IP at checkout. Subscribing while in India (or via the Indian app-store with an Indian card) locks the lower rate; features are identical worldwide.",
    plans: [
      { id: "career", label: "Career", prices: { IN: INR(1567, 11567), US: USD(39.99, 239.88), UK: GBP(29.99, 239.88), DE: EUR(34.99, 251.88), CA: CAD(39.99, 251.88) } },
      { id: "business", label: "Business", prices: { IN: INR(2350), US: USD(59.99, 575.88), UK: GBP(49.99), DE: EUR(59.99), CA: CAD(59.99) } },
    ],
  },
  {
    id: "coursera-plus",
    name: "Coursera Plus",
    category: "professional",
    iconSlug: "coursera",
    monogram: "Co",
    brandColor: "#0056D2",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Coursera applies regional pricing at checkout based on location/billing. Indian regional pricing is meaningfully cheaper on the annual plan; certificates are identical.",
    plans: [
      { id: "annual", label: "Annual", prices: { IN: INR(4117, 27540), US: USD(59, 399), UK: USD(59, 399), DE: USD(59, 399), CA: USD(59, 399) } },
    ],
  },

  // ───────────────────────── MORE CANDIDATES ─────────────────────────
  {
    id: "apple-one",
    name: "Apple One",
    category: "cloud",
    iconSlug: "apple",
    monogram: "1",
    brandColor: "#0A0A0A",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Bundle of Apple Music, TV+, iCloud+ and Arcade. Tied to your Apple ID region, so switching means the same cancel-and-re-region reset as Apple Music. India pricing is dramatically lower.",
    plans: [
      {
        id: "individual",
        label: "Individual",
        blurb: "Music, TV+, 50GB, Arcade",
        prices: { IN: INR(195), US: USD(19.95), UK: GBP(19.95), DE: EUR(19.95), CA: CAD(24.95) },
      },
      {
        id: "family",
        label: "Family",
        blurb: "up to 6 · 200GB",
        prices: { IN: INR(365), US: USD(25.95), UK: GBP(25.95), DE: EUR(25.95), CA: CAD(32.95) },
      },
    ],
  },
  {
    id: "audible",
    name: "Audible",
    category: "music",
    iconSlug: "audible",
    monogram: "Au",
    brandColor: "#F8991C",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Audible membership is tied to your Amazon/Audible marketplace. India's Premium Plus is a fraction of the US price, though the India catalogue is a little smaller and credits are marketplace-bound.",
    plans: [
      {
        id: "premium-plus",
        label: "Premium Plus",
        blurb: "1 credit / month",
        prices: { IN: INR(199, 1425), US: USD(14.95), UK: GBP(7.99), DE: EUR(9.95), CA: CAD(14.95) },
      },
    ],
  },
  {
    id: "tidal",
    name: "Tidal",
    category: "music",
    iconSlug: "tidal",
    monogram: "T",
    brandColor: "#101010",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Tidal prices by signup country and takes Indian cards. India HiFi is far cheaper than the US/EU rate for the same hi-res catalogue.",
    plans: [
      {
        id: "hifi",
        label: "HiFi",
        prices: { IN: INR(119), US: USD(10.99), UK: GBP(10.99), DE: EUR(10.99), CA: CAD(10.99) },
      },
    ],
  },
  {
    id: "strava",
    name: "Strava",
    category: "tools",
    iconSlug: "strava",
    monogram: "St",
    brandColor: "#FC4C02",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Strava applies regional pricing at checkout. India's subscription is well below the US/UK rate for identical features; an Indian card and India signup lock it in.",
    plans: [
      {
        id: "subscription",
        label: "Subscription",
        prices: { IN: INR(399, 3999), US: USD(11.99, 79.99), UK: GBP(8.99, 54.99), DE: EUR(9.99, 59.99), CA: CAD(13.99, 99.99) },
      },
    ],
  },
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    category: "video",
    iconSlug: "crunchyroll",
    monogram: "Cr",
    brandColor: "#F47521",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Anime streaming priced by account region. India's Mega Fan is a fraction of the US price for a near-identical catalogue (a few titles differ by region).",
    plans: [
      {
        id: "mega-fan",
        label: "Mega Fan",
        prices: { IN: INR(199), US: USD(11.99), UK: GBP(9.99), DE: EUR(9.99), CA: CAD(14.99) },
      },
    ],
  },
  {
    id: "amazon-music",
    name: "Amazon Music",
    category: "music",
    iconSlug: "amazonmusic",
    monogram: "AM",
    brandColor: "#46C3D0",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "account-region",
    hurdleNotes:
      "Amazon Music Unlimited is tied to your Amazon marketplace/account region. India's price is a fraction of the US rate for a near-identical catalogue.",
    plans: [
      {
        id: "unlimited",
        label: "Unlimited",
        prices: { IN: INR(149, 1499), US: USD(11.99), UK: GBP(11.99), DE: EUR(10.99), CA: CAD(11.99) },
      },
    ],
  },
  {
    id: "youtube-music",
    name: "YouTube Music",
    category: "music",
    iconSlug: "youtubemusic",
    monogram: "YM",
    brandColor: "#FF0000",
    hurdle: "medium",
    geoBlocked: false,
    switchMethod: "store-region",
    hurdleNotes:
      "Standalone music-only plan (it's already included free with YouTube Premium). Billing follows your Google Play country, same as YouTube Premium.",
    note: "If you take YouTube Premium at India pricing, YouTube Music is bundled in — you rarely need this separately.",
    plans: [
      {
        id: "individual",
        label: "Individual",
        prices: { IN: INR(109, 1090), US: USD(10.99), UK: GBP(10.99), DE: EUR(10.99), CA: CAD(10.99) },
      },
    ],
  },
  {
    id: "max",
    name: "Max (HBO)",
    category: "video",
    iconSlug: "max",
    monogram: "Max",
    brandColor: "#0046FF",
    hurdle: "high",
    geoBlocked: true,
    switchMethod: "geo",
    hurdleNotes:
      "Max isn't sold in India — there's no Indian plan to switch to. Select HBO titles are licensed to JioHotstar/JioCinema in India, but that's a separate service. Keep your local Max.",
    plans: [
      {
        id: "standard",
        label: "Standard",
        blurb: "ad-free",
        prices: { US: USD(16.99, 169.99), DE: EUR(9.99, 99.99), CA: CAD(23.99, 239.99) },
      },
    ],
  },
  {
    id: "deepl",
    name: "DeepL",
    category: "ai",
    iconSlug: "deepl",
    monogram: "DL",
    brandColor: "#0F2B46",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "DeepL Pro applies regional pricing at checkout. India's rate is notably lower than the US/EU for the same translation features.",
    plans: [
      {
        id: "starter",
        label: "Starter",
        prices: { IN: INR(630, 6300), US: USD(10.49), UK: GBP(7.49), DE: EUR(8.99), CA: CAD(13.99) },
      },
      {
        id: "advanced",
        label: "Advanced",
        prices: { IN: INR(2000, 20000), US: USD(31.49), UK: GBP(22.49), DE: EUR(28.99), CA: CAD(41.99) },
      },
    ],
  },
  {
    id: "grammarly",
    name: "Grammarly",
    category: "tools",
    iconSlug: "grammarly",
    monogram: "Gr",
    brandColor: "#027E6F",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Grammarly Pro is priced in USD worldwide — there's no India discount. Keep your local billing.",
    plans: [
      { id: "pro", label: "Pro", prices: { IN: USD(12, 144), US: USD(12, 144), UK: USD(12, 144), DE: USD(12, 144), CA: USD(12, 144) } },
    ],
  },
  {
    id: "figma",
    name: "Figma",
    category: "tools",
    iconSlug: "figma",
    monogram: "Fi",
    brandColor: "#F24E1E",
    hurdle: "none",
    geoBlocked: false,
    switchMethod: "none",
    hurdleNotes: "Figma bills a flat USD seat price globally. Nothing to optimize via India.",
    plans: [
      { id: "professional", label: "Professional", blurb: "per editor", prices: { IN: USD(16, 144), US: USD(16, 144), UK: USD(16, 144), DE: USD(16, 144), CA: USD(16, 144) } },
    ],
  },
  {
    id: "udemy",
    name: "Udemy",
    category: "professional",
    iconSlug: "udemy",
    monogram: "Ud",
    brandColor: "#A435F0",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Udemy applies steep purchasing-power pricing in India — the Personal Plan subscription (and individual courses) cost a fraction of the US price. Set your account region to India.",
    plans: [
      {
        id: "personal",
        label: "Personal Plan",
        prices: { IN: INR(650, 6500), US: USD(20, 200), UK: GBP(16, 160), DE: EUR(18, 180), CA: CAD(25, 250) },
      },
    ],
  },
  {
    id: "duolingo",
    name: "Duolingo",
    category: "professional",
    iconSlug: "duolingo",
    monogram: "Du",
    brandColor: "#58CC02",
    hurdle: "low",
    geoBlocked: false,
    switchMethod: "web-billing",
    hurdleNotes:
      "Super Duolingo is cheaper on India regional pricing, especially the annual and Family plans. Subscribe with an Indian account/billing for the lower rate.",
    plans: [
      {
        id: "super",
        label: "Super",
        prices: { IN: INR(540, 6490), US: USD(12.99, 83.99), UK: GBP(9.99, 59.99), DE: EUR(11.99, 71.99), CA: CAD(13.99, 89.99) },
      },
    ],
  },
];
