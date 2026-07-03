import { inrToLocal, type ServiceAnalysis } from "./calc";
import type { CountryCode } from "@/data/countries";

// ── Functional category mapping ───────────────────────────────────────────────

const SERVICE_FUNCTION: Record<string, { key: string; label: string }> = {
  spotify: { key: "music", label: "Music streaming" },
  "apple-music": { key: "music", label: "Music streaming" },
  tidal: { key: "music", label: "Music streaming" },
  "amazon-music": { key: "music", label: "Music streaming" },
  "youtube-music": { key: "music", label: "Music streaming" },
  audible: { key: "audiobooks", label: "Audiobooks" },
  // Video services each offer distinct content — never group as overlaps
  netflix: { key: "video-netflix", label: "Netflix" },
  "disney-plus": { key: "video-disney", label: "Disney+" },
  "amazon-prime": { key: "video-prime", label: "Amazon Prime" },
  "apple-tv-plus": { key: "video-appletv", label: "Apple TV+" },
  max: { key: "video-max", label: "Max (HBO)" },
  crunchyroll: { key: "video-crunchyroll", label: "Crunchyroll" },
  "youtube-premium": { key: "video-youtube", label: "YouTube Premium" },
  chatgpt: { key: "ai-assistant", label: "AI assistant" },
  claude: { key: "ai-assistant", label: "AI assistant" },
  "google-ai": { key: "ai-assistant", label: "AI assistant" },
  perplexity: { key: "ai-assistant", label: "AI assistant" },
  "github-copilot": { key: "ai-coding", label: "AI coding tool" },
  cursor: { key: "ai-coding", label: "AI coding tool" },
  lovable: { key: "ai-coding", label: "AI coding tool" },
  midjourney: { key: "ai-image", label: "AI image generation" },
  grok: { key: "ai-assistant", label: "AI assistant" },
  kimi: { key: "ai-assistant", label: "AI assistant" },
  deepl: { key: "translation", label: "Translation" },
  grammarly: { key: "writing", label: "Writing assistant" },
  "google-one": { key: "cloud", label: "Cloud storage" },
  icloud: { key: "cloud", label: "Cloud storage" },
  dropbox: { key: "cloud", label: "Cloud storage" },
  "apple-one": { key: "bundle", label: "Apple bundle" },
  "microsoft-365": { key: "office", label: "Office suite" },
  canva: { key: "design", label: "Design tool" },
  "adobe-cc": { key: "design", label: "Design tool" },
  figma: { key: "design", label: "Design tool" },
  notion: { key: "notes", label: "Notes / docs" },
  "1password": { key: "password", label: "Password manager" },
  proton: { key: "privacy-suite", label: "Privacy suite" },
  "x-premium": { key: "social", label: "Social posting" },
  linkedin: { key: "career", label: "Professional network" },
  "coursera-plus": { key: "learning", label: "Online learning" },
  udemy: { key: "learning", label: "Online learning" },
  duolingo: { key: "learning", label: "Online learning" },
  strava: { key: "fitness", label: "Fitness" },
};

export function functionOf(serviceId: string): { key: string; label: string } {
  return SERVICE_FUNCTION[serviceId] ?? { key: serviceId, label: "Other" };
}

// ── Pair intelligence table ───────────────────────────────────────────────────
// Keys are two sorted service IDs joined with "|"

export type OverlapVerdict =
  | "redundant"      // same job, pick one
  | "bundled"        // one service is already included inside the other
  | "complementary"  // genuinely different enough to keep both
  | "partial";       // partial overlap — nuanced, user decides

export interface PairIntel {
  verdict: OverlapVerdict;
  /** Which service id to keep (for redundant/bundled). Omit for complementary. */
  keepId?: string;
  title: string;
  /** Main explanation shown as the overlap reason. */
  reason: string;
  /** Optional "but if…" caveat surfaced below the reason. */
  caveat?: string;
}

function pairKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

export const PAIR_INTEL: Record<string, PairIntel> = {

  // ── MUSIC ──────────────────────────────────────────────────────────────────
  [pairKey("spotify", "apple-music")]: {
    verdict: "redundant",
    title: "Two music streaming services",
    reason:
      "Spotify and Apple Music both cover 100M+ tracks and are genuinely interchangeable for most listening. At Indian prices (₹119 vs ₹99/mo) the cost difference is tiny, but paying for both makes no sense.",
    caveat:
      "Apple Music wins if you're deep in the Apple ecosystem — Siri integration, HomePod, lossless spatial audio on AirPods, and it works seamlessly with Apple One. Spotify wins if you use Android, smart TVs, or want superior cross-device discovery and collaborative playlists. Pick by ecosystem, not price.",
  },
  [pairKey("spotify", "tidal")]: {
    verdict: "redundant",
    keepId: "tidal",
    title: "Spotify + Tidal",
    reason:
      "Both are music streaming services. Tidal at ₹99/mo (HiFi) is cheaper than Spotify in India and adds lossless FLAC and MQA/Dolby Atmos Masters.",
    caveat:
      "Keep Tidal if you have a high-end DAC, wired headphones, or a home audio setup where you'll actually hear the difference. Stick with Spotify if you mostly use AirPods or Bluetooth speakers — you won't hear FLAC over Bluetooth codecs anyway.",
  },
  [pairKey("spotify", "youtube-music")]: {
    verdict: "bundled",
    keepId: "spotify",
    title: "YouTube Music is free inside YouTube Premium",
    reason:
      "YouTube Premium already includes YouTube Music at no extra cost. If you're keeping YouTube Premium, you're paying for a music service you don't need.",
    caveat:
      "YouTube Music's catalogue for Indian/Bollywood music and independent artists is actually deeper than Spotify's in some niches. Many people switch their primary music app to YT Music and cancel Spotify after going Premium.",
  },
  [pairKey("apple-music", "youtube-music")]: {
    verdict: "bundled",
    keepId: "apple-music",
    title: "YouTube Music is free inside YouTube Premium",
    reason:
      "YouTube Premium includes YouTube Music. If you have Apple Music too, you're paying twice for a music streaming slot you can only use one of.",
    caveat:
      "Some people keep Apple Music for its curated editorial playlists and Spatial Audio library, and use YouTube Music only for music videos. That's a legitimate use — but you should actively use both, not just let one idle.",
  },
  [pairKey("spotify", "amazon-music")]: {
    verdict: "redundant",
    keepId: "spotify",
    title: "Spotify vs Amazon Music Unlimited",
    reason:
      "Amazon Music Unlimited as a standalone subscription overlaps almost entirely with Spotify. At Indian prices Spotify wins on catalogue depth, discovery algorithms, and cross-device apps.",
    caveat:
      "Amazon Music HD comes free inside certain Prime bundles. If you already pay for Amazon Prime Video, check whether Music is included — if it is, it may be worth downgrading instead of cancelling.",
  },
  [pairKey("tidal", "apple-music")]: {
    verdict: "redundant",
    keepId: "tidal",
    title: "Two high-fidelity music services",
    reason:
      "Tidal and Apple Music both offer lossless and Spatial Audio. At Indian prices Tidal HiFi (₹99/mo) edges out Apple Music (₹99/mo) slightly on lossless formats and pays artists better.",
    caveat:
      "Apple Music is the clear winner inside the Apple ecosystem — Siri, HomePod, CarPlay, and especially Apple One. If you're already on Apple One (which includes Apple Music), Tidal becomes a premium add-on for audio nerds only.",
  },

  // ── VIDEO ──────────────────────────────────────────────────────────────────
  [pairKey("youtube-premium", "netflix")]: {
    verdict: "complementary",
    title: "YouTube Premium vs Netflix — different universes",
    reason:
      "These serve fundamentally different content. YouTube Premium is ad-free YouTube (creator content, live events, shorts, YouTube Music) plus offline downloads. Netflix is a curated originals and licensed library. Most heavy viewers keep both.",
    caveat:
      "If your household actively watches both, this is fine. If you're looking to cut one: Netflix India at ₹499/mo has the stronger scripted content library; YouTube Premium at ₹149/mo has more variety and real-time appeal. Rarely true waste.",
  },
  [pairKey("apple-tv-plus", "netflix")]: {
    verdict: "complementary",
    title: "Apple TV+ vs Netflix — different content strategies",
    reason:
      "Apple TV+ is Apple Originals only (Ted Lasso, Severance, The Morning Show, Slow Horses) — premium quality but a small catalogue. Netflix has the broadest licensed + original library. Content doesn't overlap.",
    caveat:
      "Apple TV+ at ₹99/mo is cheap enough that many people treat it as a permanent add-on. It's included free for a year with new Apple devices. If you have Apple One, TV+ is already in the bundle — and then this 'overlap' is already paid for.",
  },
  [pairKey("youtube-premium", "apple-tv-plus")]: {
    verdict: "complementary",
    title: "YouTube Premium vs Apple TV+ — completely different content",
    reason:
      "No meaningful overlap. YouTube Premium = ad-free creator content + YouTube Music. Apple TV+ = premium Apple Originals. Many households run both alongside Netflix.",
    caveat:
      "If you're on Apple One, Apple TV+ is already included. At ₹99/mo standalone it's one of the cheapest premium video services in India — keeping both is usually fine if you actively watch Apple shows.",
  },

  // ── AI ASSISTANTS ──────────────────────────────────────────────────────────
  [pairKey("claude", "chatgpt")]: {
    verdict: "complementary",
    title: "Claude + ChatGPT — different strengths, legitimate duo",
    reason:
      "Claude and ChatGPT are not interchangeable. Claude Pro leads on long-context reasoning, nuanced writing, code review, and deep document analysis. ChatGPT Plus (GPT-4o) leads on DALL-E image generation, voice mode, real-time browsing, and the plugin/GPT store. Power users route tasks: Claude for depth, ChatGPT for breadth.",
    caveat:
      "Smart combo: Claude Pro ($20/mo) + ChatGPT Go (₹399/mo India-only) gives you Claude's full reasoning depth for heavy tasks and ChatGPT's quick-query access at a fraction of two full Pro tiers. ChatGPT Go has lower message limits but handles casual queries fine. If you rarely hit Claude's limits, consider dropping to Claude Pro only — the free ChatGPT tier handles simple tasks. Both are globally priced; no India arbitrage available.",
  },
  [pairKey("claude", "google-ai")]: {
    verdict: "complementary",
    title: "Claude + Google AI Pro — different jobs, plus Google One 2TB is bundled",
    reason:
      "Claude Pro excels at long-form reasoning, writing, and code analysis. Google AI Pro gives you Gemini 2.0/2.5 Flash + Deep Research + NotebookLM Plus — and critically, it bundles 2 TB of Google One storage (replacing a ₹650/mo standalone Google One subscription). If you already subscribe to Google One 2TB, Google AI Pro at ₹1,950/mo makes the upgrade nearly free.",
    caveat:
      "If you have Google One 2TB and are considering Google AI Pro, the net cost of the AI upgrade is roughly ₹1,300/mo after counting the storage you'd consolidate. These two models genuinely complement each other — Gemini is stronger on Google Workspace (Docs, Gmail, Meet) while Claude is stronger on independent reasoning tasks.",
  },
  [pairKey("chatgpt", "google-ai")]: {
    verdict: "complementary",
    title: "ChatGPT + Gemini — competing generalists with different integrations",
    reason:
      "Both are general-purpose AI assistants, but their integrations differ sharply. Google AI Pro integrates natively into Gmail, Google Docs, Search, and Meet. ChatGPT Plus integrates with DALL-E, voice mode, and a plugin/GPT marketplace. If your workflow is Google-heavy, Gemini often wins on integration; ChatGPT wins on creative and image tasks.",
    caveat:
      "Google AI Pro also bundles 2TB Google One storage. If you're paying separately for Google One, consolidating into Google AI Pro may reduce the net cost of this 'overlap' to almost nothing.",
  },
  [pairKey("claude", "perplexity")]: {
    verdict: "complementary",
    title: "Claude + Perplexity — reasoning engine + search engine",
    reason:
      "These solve different problems. Perplexity Pro is a real-time web search tool with citations — it excels at current events, fact-checking, research with sources, and market data. Claude is a reasoning model — it excels at analysing documents you give it, writing, and thinking through problems. They don't compete; they complement.",
    caveat:
      "Perplexity Pro at $20/mo is globally priced, but Airtel subscribers in India sometimes get it bundled free with their plan. Check your Airtel benefits before paying. If you use Claude for research too, you may only reach for Perplexity for its live web citations — consider whether the Pro tier of Perplexity earns its keep vs the free tier.",
  },
  [pairKey("chatgpt", "perplexity")]: {
    verdict: "complementary",
    title: "ChatGPT + Perplexity — generation vs search",
    reason:
      "Perplexity is a search-first tool with real-time web citations — not a generative assistant. ChatGPT Plus has web browsing too (via SearchGPT), but Perplexity's search UX is faster and more citation-dense. The use cases don't overlap much for power users.",
    caveat:
      "If your main reason for using Perplexity is web search, ChatGPT Plus's browsing may cover it. Try using ChatGPT's search mode for a week — if it handles your research needs, you can drop Perplexity's Pro tier.",
  },
  [pairKey("google-ai", "perplexity")]: {
    verdict: "complementary",
    title: "Gemini + Perplexity — deep integration vs open search",
    reason:
      "Google AI Pro includes Gemini with web grounding — it can search the web, but within Google's ecosystem. Perplexity gives you source-cited search across the open web with a cleaner research UI. They complement rather than replace.",
    caveat:
      "Airtel subscribers may get Perplexity Pro free. Google AI Pro's search-grounded answers are tighter with YouTube and Google properties. Perplexity Pro is better for cross-source academic or market research.",
  },

  [pairKey("grok", "chatgpt")]: {
    verdict: "complementary",
    title: "Grok + ChatGPT — real-time X data vs broad ecosystem",
    reason:
      "Grok's defining edge is live access to the X (Twitter) firehose — breaking news, trending topics, and real-time social context that no other AI has. ChatGPT Plus covers DALL-E image generation, voice mode, a broad plugin ecosystem, and general-purpose reasoning. These don't compete much.",
    caveat:
      "If your main use case is research, news analysis, or tracking social discourse, Grok earns its keep. If you rarely need real-time X data, ChatGPT's SearchGPT covers most web-search needs. Grok is also bundled with X Premium+ ($22/mo) — if you already pay for X Premium+, you have SuperGrok included; a standalone subscription is redundant.",
  },
  [pairKey("grok", "claude")]: {
    verdict: "complementary",
    title: "Grok + Claude — live social context vs deep reasoning",
    reason:
      "Grok specialises in real-time X/Twitter data, current events, and social trend analysis. Claude specialises in long-context document reasoning, nuanced writing, and code analysis. They operate in almost non-overlapping task spaces.",
    caveat:
      "A niche but powerful combo for research-heavy users: use Grok to surface what's happening now, paste relevant threads into Claude for deep analysis. If you have X Premium+, SuperGrok is already included — check before paying separately.",
  },
  [pairKey("grok", "google-ai")]: {
    verdict: "complementary",
    title: "Grok + Gemini — X data vs Google ecosystem integration",
    reason:
      "Grok gives you real-time X firehose access. Gemini Pro integrates deeply with Google Workspace (Docs, Gmail, Search, Meet) and bundles 2TB Google One storage. These serve entirely different daily workflows.",
    caveat:
      "Most users won't need both unless they work heavily across X/social media AND Google Workspace. If you already have X Premium+, SuperGrok is bundled in — paying for standalone SuperGrok on top would be redundant.",
  },
  [pairKey("kimi", "claude")]: {
    verdict: "complementary",
    title: "Kimi + Claude — extreme long context vs deep reasoning",
    reason:
      "Kimi AI's 2 million token context window is the longest available in any consumer AI product — it can ingest an entire codebase, a full book, or hundreds of research papers in one session. Claude Pro has a 200K context window but stronger reasoning, writing quality, and instruction-following. They complement each other at different scales.",
    caveat:
      "Use Kimi when you need to load an entire large document set at once (legal contracts, code repos, research libraries). Use Claude when you need nuanced reasoning or high-quality writing on the content you've already found. Kimi's free tier is unusually generous — try it before subscribing to the paid tier.",
  },
  [pairKey("kimi", "chatgpt")]: {
    verdict: "complementary",
    title: "Kimi + ChatGPT — massive context vs broad capabilities",
    reason:
      "Kimi handles tasks that need an enormous context window (full-document analysis, long codebases, research synthesis across many papers). ChatGPT Plus handles image generation, voice mode, real-time browsing, and the GPT plugin ecosystem. Low functional overlap.",
    caveat:
      "Kimi Pro at $9.99/mo is one of the cheaper AI subscriptions. If you regularly work with very long documents, it pairs well with ChatGPT without much redundancy. Try Kimi's free tier first — the context limit is high enough that many users never need to upgrade.",
  },
  [pairKey("kimi", "google-ai")]: {
    verdict: "complementary",
    title: "Kimi + Gemini — both long context, but different integrations",
    reason:
      "Both Kimi and Gemini 2.5 Pro offer very large context windows (2M and 1M tokens respectively). Gemini integrates natively into Google Workspace and bundles 2TB Google One storage. Kimi focuses purely on the AI assistant experience without ecosystem lock-in.",
    caveat:
      "If you're already a heavy Google Workspace user, Gemini Pro's integrations may cover your long-context needs and make Kimi redundant. If you work outside Google's ecosystem or want a standalone long-context model, Kimi's price ($9.99/mo) makes it a low-cost complement.",
  },
  [pairKey("kimi", "perplexity")]: {
    verdict: "complementary",
    title: "Kimi + Perplexity — document depth vs live web search",
    reason:
      "Kimi excels at ingesting documents you already have — long PDFs, code, reports. Perplexity excels at finding and citing sources across the live web. These are genuinely different research workflows.",
    caveat:
      "Perplexity is available free through Airtel in India — check your plan before paying. Kimi's free tier handles many document analysis needs. You may not need to pay for both.",
  },

  // ── AI CODING ──────────────────────────────────────────────────────────────
  [pairKey("cursor", "github-copilot")]: {
    verdict: "partial",
    keepId: "cursor",
    title: "Cursor vs GitHub Copilot — IDE overlap depends on your workflow",
    reason:
      "Cursor is a full AI-native IDE (VS Code fork) with built-in Claude and GPT-4o for completions, chat, and multi-file edits. GitHub Copilot is an extension that adds AI completions to VS Code, JetBrains, Vim, etc. If you live in Cursor, Copilot's completion feature is redundant — Cursor's Tab completions are superior.",
    caveat:
      "Copilot Pro earns its keep if you work across multiple editors (JetBrains for Java, Neovim, or VS Code for a specific project) that Cursor doesn't cover, or if your team requires it for Copilot Workspace / Enterprise reviews. Otherwise, go Cursor-only.",
  },
  [pairKey("cursor", "lovable")]: {
    verdict: "complementary",
    title: "Cursor + Lovable — code editor vs app scaffolder",
    reason:
      "These are tools for different phases of development. Lovable is an AI app builder — give it a prompt, get a full-stack app scaffold, database, and deployment. Cursor is for developing, iterating, and maintaining code. Many people use Lovable to scaffold and Cursor to build on top.",
    caveat:
      "If you primarily use Lovable to scaffold and rarely touch the code after, you may not need Cursor at the same level. If you're a developer who scaffolds with Lovable then heavily customises in an IDE, both earn their keep.",
  },
  [pairKey("github-copilot", "chatgpt")]: {
    verdict: "partial",
    keepId: "github-copilot",
    title: "Copilot + ChatGPT — IDE integration vs general chat",
    reason:
      "GitHub Copilot Pro+ now includes access to Claude Sonnet and GPT-4o within your IDE, plus Copilot Chat for explaining code, writing tests, and PR reviews — inline, in your editor. ChatGPT Plus gives you the same models in a browser tab, plus DALL-E, voice, and GPT store.",
    caveat:
      "If your main use for ChatGPT is coding help, Copilot may cover it. Keep ChatGPT Plus if you also use it for non-coding tasks (writing, image generation, voice mode, research). If coding is 90% of your use case, Copilot Pro+ alone is leaner.",
  },
  [pairKey("github-copilot", "claude")]: {
    verdict: "complementary",
    title: "Copilot + Claude — IDE inline vs long-context review",
    reason:
      "GitHub Copilot handles inline completions, quick chat, and PR diffs inside your editor. Claude Pro handles long-context code review, architecture discussions, and analysing large codebases you paste in. These work at different scales.",
    caveat:
      "Copilot Pro+ now includes Claude Sonnet access in the IDE, which reduces the gap. But Claude's 200K context window for reviewing entire codebases or long documents has no equivalent in Copilot Chat. If you do architectural work or large refactors, keeping both is justified.",
  },

  // ── CLOUD STORAGE ──────────────────────────────────────────────────────────
  [pairKey("google-one", "google-ai")]: {
    verdict: "bundled",
    keepId: "google-ai",
    title: "Google One storage is already inside Google AI Pro",
    reason:
      "Google AI Pro (₹1,950/mo) bundles 2 TB of Google One storage. If you're already on Google One 2TB (₹650/mo), upgrading to Google AI Pro gives you Gemini 2.5 Pro, Deep Research, NotebookLM Plus, and all Google Workspace AI features — for about ₹1,300/mo more than you pay now. The standalone Google One plan becomes redundant.",
    caveat:
      "If you only need 100GB or 200GB of storage, Google AI Pro's 2TB may be overkill storage-wise. But if your storage need is already at 2TB, the AI upgrade is nearly free relative to what you're already spending.",
  },
  [pairKey("icloud", "apple-one")]: {
    verdict: "bundled",
    keepId: "apple-one",
    title: "iCloud+ is already inside Apple One",
    reason:
      "Apple One Individual includes 50GB iCloud+ storage. Apple One Family includes 200GB. Both cover the baseline Apple ID backup and photo storage need. A standalone iCloud+ subscription on top of Apple One is pure waste.",
    caveat:
      "If you need more than 200GB (Apple One Family cap), you'd need a separate iCloud+ upgrade tier (2TB at ₹219/mo in India). In that case, the extra storage plan is valid — only the baseline overlap is the issue.",
  },
  [pairKey("apple-music", "apple-one")]: {
    verdict: "bundled",
    keepId: "apple-one",
    title: "Apple Music is already inside Apple One",
    reason:
      "Apple One (Individual or Family) includes Apple Music at no extra cost. A standalone Apple Music subscription alongside Apple One is paying twice for the same thing.",
    caveat:
      "Apple One in India (Individual ₹195/mo) bundles Music + TV+ + Arcade + iCloud 50GB. At ₹195/mo vs Apple Music alone at ₹99/mo, Apple One is often a better deal anyway — you get TV+ and Arcade essentially free.",
  },
  [pairKey("apple-tv-plus", "apple-one")]: {
    verdict: "bundled",
    keepId: "apple-one",
    title: "Apple TV+ is already inside Apple One",
    reason:
      "Apple TV+ is bundled in Apple One. Subscribing to it separately alongside Apple One is double-paying for a service you already have.",
    caveat:
      "If you received a free Apple TV+ year with a device purchase and haven't started Apple One yet, run out the free period first — then evaluate whether Apple One's bundle price beats standalone subscriptions.",
  },
  [pairKey("microsoft-365", "google-one")]: {
    verdict: "partial",
    title: "Microsoft 365 + Google One — storage overlap, but different clouds",
    reason:
      "Microsoft 365 Personal/Family includes 1TB of OneDrive storage per person. If OneDrive covers your storage needs, a separate Google One plan primarily adds Google Drive storage and Gmail quota expansion.",
    caveat:
      "If you actively use both Google Drive (for Docs/Sheets/Workspace collaboration) and OneDrive (for Office files), both earn their keep. If you only use one cloud, reconsider the other. The productivity suites themselves (Office vs Google Workspace) don't overlap — you likely need both for compatibility.",
  },
  // ── ANIME / CRUNCHYROLL ────────────────────────────────────────────────────
  [pairKey("crunchyroll", "netflix")]: {
    verdict: "partial",
    title: "Crunchyroll + Netflix — mostly complementary, some anime overlap",
    reason:
      "Crunchyroll is the dedicated anime platform — simulcasts within hours of Japan airing, 1,000+ titles, deep back-catalogue. Netflix has a curated anime slate (Demon Slayer, Attack on Titan S4, Jujutsu Kaisen, One Piece remake) but far less breadth and no simulcasts. For casual anime viewers, Netflix alone may be enough.",
    caveat:
      "If you watch seasonal anime as it airs, Crunchyroll is irreplaceable — Netflix gets titles months later if at all. If you only watch 2–3 popular titles per year that Netflix already carries, you may not need Crunchyroll. Check your actual watch history: if it's all Netflix-available titles, cancel Crunchyroll.",
  },
  [pairKey("crunchyroll", "amazon-prime")]: {
    verdict: "partial",
    title: "Crunchyroll + Amazon Prime Video — minor anime overlap",
    reason:
      "Amazon Prime Video India has a growing anime library (Vinland Saga, Made in Abyss, Overlord, some exclusives) but it's much smaller than Crunchyroll's 1,000+ titles. For dedicated anime viewers Crunchyroll is still essential; Prime Video's anime is a bonus, not a replacement.",
    caveat:
      "Amazon Prime India also offers Prime Video Channels as add-ons (e.g., Paramount+, Lionsgate Play, Eros Now). If you subscribe to individual streaming services that are available as Prime Channels, consolidating through Prime can be cheaper and means one billing relationship.",
  },
  [pairKey("crunchyroll", "disney-plus")]: {
    verdict: "complementary",
    title: "Crunchyroll + Disney+ / JioHotstar — different catalogues",
    reason:
      "No meaningful anime overlap. Disney+/JioHotstar India carries a handful of Studio Ghibli films and some Demon Slayer movies, but Crunchyroll's seasonal simulcast library is completely separate. These serve different content needs.",
    caveat:
      "JioHotstar India is geo-blocked abroad — if you're outside India you can't use the Indian plan. Outside India Disney+ and JioHotstar are separate services with separate catalogues. Keep your local Disney+ subscription; it can't be replaced by the Indian Hotstar.",
  },

  // ── AMAZON PRIME CHANNELS ──────────────────────────────────────────────────
  [pairKey("amazon-prime", "netflix")]: {
    verdict: "complementary",
    title: "Amazon Prime + Netflix — standard streaming duo",
    reason:
      "Prime Video and Netflix have almost no content overlap (different originals, different licensing). Most households run both. Prime also bundles free shipping, Prime Music, and Prime Reading — it's not just a streaming service.",
    caveat:
      "Amazon Prime Video Channels lets you add Paramount+, AMC+, Lionsgate Play, Eros Now, and others directly through Prime — one payment, one interface, often cheaper than subscribing directly. If you pay for any of those separately, check whether bundling through Prime Video Channels saves money.",
  },

  [pairKey("dropbox", "google-one")]: {
    verdict: "redundant",
    keepId: "google-one",
    title: "Dropbox vs Google One — cloud file sync overlap",
    reason:
      "Both provide cloud file sync storage. Google One at Indian prices (100GB ₹130/mo, 2TB ₹650/mo) is significantly cheaper than Dropbox Plus ($11.99/mo globally priced). Unless you have a specific Dropbox workflow (Paper, Paper automations, selective sync on teams), Google One wins on price.",
    caveat:
      "Dropbox has superior third-party app integrations and team sharing features. If your team uses Dropbox Business, or you rely on Dropbox's desktop app selective sync, keep it. For solo personal storage, Google One is the better value — especially in India.",
  },
  // ── Proton pairs ────────────────────────────────────────────────────────
  [pairKey("proton", "1password")]: {
    verdict: "partial",
    keepId: "1password",
    title: "Proton Unlimited + 1Password — overlapping on passwords",
    reason:
      "Proton Unlimited includes Proton Pass, a solid end-to-end encrypted password manager. If you're already on Proton Unlimited, Proton Pass covers the core password manager use case and 1Password becomes redundant for most users.",
    caveat:
      "Keep 1Password if you rely on Travel Mode, fine-grained team vaults, or Watchtower (breach monitoring). Proton Pass is catching up but still lacks some power-user features. Otherwise, consolidate onto Pass and cancel 1Password.",
  },
  [pairKey("proton", "dropbox")]: {
    verdict: "partial",
    keepId: "proton",
    title: "Proton Unlimited + Dropbox — cloud storage overlap",
    reason:
      "Proton Unlimited gives you 500 GB of end-to-end encrypted Proton Drive storage, which directly overlaps with Dropbox's file-sync purpose. Dropbox Plus costs $12/mo globally with no India arbitrage — Proton Unlimited ($9.99/mo) gives you the same storage plus Mail, VPN, and Pass.",
    caveat:
      "Stick with Dropbox if deep third-party integrations (Paper, Smart Sync, selective sync) are essential to your workflow. For straightforward file backup and sharing, Proton Drive is a cheaper and more private alternative.",
  },
  [pairKey("proton", "google-one")]: {
    verdict: "complementary",
    title: "Proton Unlimited + Google One — different storage ecosystems",
    reason:
      "Google One storage is tied to Gmail, Google Photos, and Drive — you can't replace it with Proton Drive unless you fully migrate. Proton Drive is a private, encrypted complement. Most users with heavy Google usage will need both.",
    caveat:
      "If you use Google Photos as your photo backup, you need Google One storage regardless. Proton Drive works best for documents and files where privacy matters, not as a Google Photos replacement.",
  },

  [pairKey("icloud", "google-one")]: {
    verdict: "partial",
    title: "iCloud+ + Google One — two separate cloud ecosystems",
    reason:
      "iCloud stores Apple device backups, photos (if using iCloud Photos), and Apple app data — you often can't easily replace this on Android/Google. Google One expands Gmail storage, Google Drive, and Google Photos. These serve different ecosystems.",
    caveat:
      "Most Apple ecosystem users need both. The question is tier: if you're paying for 200GB on both, you may be able to downgrade one. Photos take the most space — pick one as your primary photo backup (Google Photos or iCloud Photos) and downsize the other.",
  },
};

// ── Overlap detection ─────────────────────────────────────────────────────────

export interface OverlapGroup {
  key: string;
  label: string;
  items: ServiceAnalysis[];
  /** Cheapest-to-keep option (lowest India price) */
  recommended: ServiceAnalysis;
  /** Monthly INR spent on the duplicates you could drop */
  redundantINR: number;
  /** Per-pair intel for all pairs in this group */
  pairIntel: Array<{ a: ServiceAnalysis; b: ServiceAnalysis; intel: PairIntel | null }>;
  /** Worst verdict in this group (redundant > partial > bundled > complementary) */
  worstVerdict: OverlapVerdict;
}

const VERDICT_WEIGHT: Record<OverlapVerdict, number> = {
  redundant: 4,
  bundled: 3,
  partial: 2,
  complementary: 1,
};

const valueOf = (a: ServiceAnalysis) => (a.indiaINR > 0 ? a.indiaINR : a.localINR);

/** Group selected services that perform the same function and have >1 member. */
export function findOverlaps(analyses: ServiceAnalysis[]): OverlapGroup[] {
  const buckets = new Map<string, ServiceAnalysis[]>();
  for (const a of analyses) {
    const { key } = functionOf(a.service.id);
    if (key === "bundle") continue;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(a);
  }

  const groups: OverlapGroup[] = [];
  for (const [key, items] of buckets) {
    if (items.length < 2) continue;
    const label = functionOf(items[0].service.id).label;

    // Build pair intel for all pairs in this group
    const pairIntel: OverlapGroup["pairIntel"] = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const intel = PAIR_INTEL[pairKey(items[i].service.id, items[j].service.id)] ?? null;
        pairIntel.push({ a: items[i], b: items[j], intel });
      }
    }

    const worstVerdict: OverlapVerdict = pairIntel.reduce<OverlapVerdict>((worst, { intel }) => {
      if (!intel) return worst;
      return VERDICT_WEIGHT[intel.verdict] > VERDICT_WEIGHT[worst] ? intel.verdict : worst;
    }, "complementary");

    // Recommended = the keepId from the most severe redundant/bundled pair, else cheapest
    let recommended = [...items].sort((x, y) => valueOf(x) - valueOf(y))[0];
    for (const { intel } of pairIntel) {
      if (intel?.keepId && (intel.verdict === "redundant" || intel.verdict === "bundled")) {
        const found = items.find((i) => i.service.id === intel.keepId);
        if (found) { recommended = found; break; }
      }
    }

    const redundantINR = items
      .filter((i) => i.service.id !== recommended.service.id)
      .reduce((s, i) => s + i.localINR, 0);

    groups.push({ key, label, items, recommended, redundantINR, pairIntel, worstVerdict });
  }

  // Sort: redundant first, then partial, then bundled, then complementary; within tier by redundantINR
  return groups.sort((a, b) => {
    const vd = VERDICT_WEIGHT[b.worstVerdict] - VERDICT_WEIGHT[a.worstVerdict];
    return vd !== 0 ? vd : b.redundantINR - a.redundantINR;
  });
}

export function totalRedundantINR(groups: OverlapGroup[]): number {
  return groups
    .filter((g) => g.worstVerdict !== "complementary")
    .reduce((s, g) => s + g.redundantINR, 0);
}

export function redundantLocal(amountINR: number, residence: CountryCode): string {
  return inrToLocal(amountINR, residence);
}
