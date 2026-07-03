import type { CountryCode } from "@/data/countries";
import { formatINR, inrToLocal, type Billing, type ServiceAnalysis } from "./calc";
import { findOverlaps, totalRedundantINR, type OverlapGroup, type OverlapVerdict } from "./overlap";

export interface OverlapSummary {
  group: OverlapGroup;
  /** Primary heading for the card */
  title: string;
  /** Rich reason pulled from pair intel, or auto-generated fallback */
  reason: string;
  /** Nuanced caveat from pair intel */
  caveat?: string;
  verdict: OverlapVerdict;
}

export interface BundleOpportunity {
  id: string;
  title: string;
  /** One-line what the bundle gives you */
  what: string;
  /** Which selected service IDs are covered by this bundle */
  matchedIds: string[];
  /** If the bundle is already a service in our catalog */
  bundleServiceId?: string;
  /** Monthly savings in INR vs. paying separately */
  savingsINR: number;
  /** Human-readable bundle price note */
  priceNote: string;
}

export interface StackSummary {
  headline: string;
  overlaps: OverlapSummary[];
  bundles: BundleOpportunity[];
  tips: string[];
  redundantINR: number;
}

const periodWord = (b: Billing) => (b === "monthly" ? "mo" : "yr");

function buildOverlapSummaries(
  groups: OverlapGroup[],
  residence: CountryCode,
  billing: Billing
): OverlapSummary[] {
  return groups.map((group) => {
    const keep = group.recommended;
    const others = group.items.filter((i) => i.service.id !== keep.service.id);
    const saving = inrToLocal(group.redundantINR, residence);
    const period = periodWord(billing);

    // For 2-item groups, use pair intel directly
    if (group.pairIntel.length === 1 && group.pairIntel[0].intel) {
      const { intel } = group.pairIntel[0];
      let reason = intel.reason;

      // Append savings context for non-complementary overlaps
      if (intel.verdict !== "complementary" && group.redundantINR > 0) {
        reason += ` Dropping the redundant subscription frees ~${saving}/${period}.`;
      }

      return {
        group,
        title: intel.title,
        reason,
        caveat: intel.caveat,
        verdict: intel.verdict,
      };
    }

    // For 3+ item groups, synthesise from the most severe pair
    const worstPair = group.pairIntel
      .filter((p) => p.intel)
      .sort((a, b) => {
        const w: Record<OverlapVerdict, number> = { redundant: 4, bundled: 3, partial: 2, complementary: 1 };
        return w[b.intel!.verdict] - w[a.intel!.verdict];
      })[0];

    if (worstPair?.intel) {
      const { intel } = worstPair;
      let reason = intel.reason;
      if (others.length > 1) {
        const otherNames = others.map((o) => o.service.name).join(", ");
        reason += ` With ${others.length} overlapping services (${otherNames}), consolidating could free ~${saving}/${period}.`;
      }
      return {
        group,
        title: intel.title,
        reason,
        caveat: intel.caveat,
        verdict: group.worstVerdict,
      };
    }

    // Generic fallback
    const keepPrice =
      keep.indiaPrice != null
        ? `India ${formatINR(keep.indiaINR)}/${period}`
        : "your current rate";
    const otherNames = others.map((o) => o.service.name);
    const dropList =
      otherNames.length === 1
        ? otherNames[0]
        : `${otherNames.slice(0, -1).join(", ")} and ${otherNames[otherNames.length - 1]}`;

    return {
      group,
      title: `${group.label} — ${group.items.length} services`,
      reason: `Keep ${keep.service.name} (${keepPrice}) for ${group.label.toLowerCase()}. ${dropList} ${
        others.length === 1 ? "covers" : "cover"
      } the same job — cancelling ${others.length === 1 ? "it" : "them"} frees ~${saving}/${period}.`,
      verdict: group.worstVerdict,
    };
  });
}

function planIndiaMonthly(plan: ServiceAnalysis["plan"]): number | null {
  const p = plan.prices.IN;
  if (!p) return null;
  if (p.monthly != null) return p.monthly;
  if (p.annual != null) return p.annual / 12;
  return null;
}

function buildBundleOpportunities(
  analyses: ServiceAnalysis[],
  residence: CountryCode,
  billing: Billing
): BundleOpportunity[] {
  const bundles: BundleOpportunity[] = [];
  const byId = new Map(analyses.map((a) => [a.service.id, a]));
  const period = periodWord(billing);

  // ── Apple One ─────────────────────────────────────────────────────────────
  // Covers Apple Music, Apple TV+, iCloud+ 50 GB — plus Arcade
  if (!byId.has("apple-one")) {
    const appleComponents: Record<string, string> = {
      "apple-music": "Apple Music",
      "apple-tv-plus": "Apple TV+",
      icloud: "iCloud+",
    };
    const matched = Object.keys(appleComponents).filter((id) => byId.has(id));
    if (matched.length >= 2) {
      // Sum what the user is currently paying (in INR equivalent) for matched components
      const sumINR = matched.reduce((s, id) => s + (byId.get(id)!.localINR ?? 0), 0);
      const bundleINR = billing === "monthly" ? 195 : 1959 / 12; // Apple One Individual India
      const savingsINR = Math.max(0, sumINR - bundleINR);
      bundles.push({
        id: "apple-one-bundle",
        title: "Bundle with Apple One",
        what: `${matched.map((id) => appleComponents[id]).join(", ")} + Arcade in one subscription`,
        matchedIds: matched,
        bundleServiceId: "apple-one",
        savingsINR,
        priceNote: `Apple One Individual · ₹195/${period} (IN) · $${billing === "monthly" ? "19.95" : "199.95"}/${period} (US) — saves ~${inrToLocal(savingsINR, residence)}/${period} vs. paying separately`,
      });
    }
  }

  // ── Google AI Pro absorbs Google One 2TB ──────────────────────────────────
  if (byId.has("google-ai") && byId.has("google-one")) {
    const googleOne = byId.get("google-one")!;
    const googleOneINR = googleOne.localINR ?? 0;
    const googleAI = byId.get("google-ai")!;
    // Only suggest if user isn't already on Pro (which includes 2TB)
    if (googleAI.plan.id !== "pro" || googleOneINR > 0) {
      const bundleINR = 1950; // Google AI Pro India monthly
      const currentAIINR = googleAI.localINR ?? 0;
      const savingsINR = Math.max(0, currentAIINR + googleOneINR - bundleINR);
      bundles.push({
        id: "google-ai-pro-bundle",
        title: "Upgrade to Google AI Pro — drops Google One",
        what: "Google AI Pro already includes 2 TB Google One storage",
        matchedIds: ["google-ai", "google-one"],
        bundleServiceId: "google-ai",
        savingsINR,
        priceNote: `Google AI Pro · ₹1,950/mo (IN) · $19.99/mo (US) — net extra cost for adding Gemini is ~${inrToLocal(Math.max(0, bundleINR - googleOneINR), residence)}/${period} after removing standalone Google One`,
      });
    }
  }

  // ── Amazon Prime absorbs Amazon Music ─────────────────────────────────────
  if (byId.has("amazon-prime") && byId.has("amazon-music")) {
    const music = byId.get("amazon-music")!;
    const musicINR = music.localINR ?? 0;
    bundles.push({
      id: "amazon-music-bundle",
      title: "Amazon Music is inside Prime",
      what: "Amazon Prime includes Prime Music (ad-free, 100M songs) at no extra cost",
      matchedIds: ["amazon-prime", "amazon-music"],
      bundleServiceId: "amazon-prime",
      savingsINR: musicINR,
      priceNote: `Drop standalone Amazon Music (${inrToLocal(musicINR, residence)}/${period}) — Prime already covers it`,
    });
  }

  // ── YouTube Premium absorbs YouTube Music ─────────────────────────────────
  if (byId.has("youtube-premium") && byId.has("spotify")) {
    // Not a bundle per se, but worth surfacing as a "switch" opportunity
    const spotify = byId.get("spotify")!;
    const spotifyINR = spotify.localINR ?? 0;
    bundles.push({
      id: "youtube-music-bundle",
      title: "YouTube Premium includes YouTube Music",
      what: "Switch your music app to YouTube Music and cancel Spotify — it's already in your Premium subscription",
      matchedIds: ["youtube-premium", "spotify"],
      bundleServiceId: "youtube-premium",
      savingsINR: spotifyINR,
      priceNote: `Cancel Spotify (${inrToLocal(spotifyINR, residence)}/${period}) and use YouTube Music — zero extra cost`,
    });
  }

  // ── Proton Unlimited absorbs Mail Plus + VPN Plus ─────────────────────────
  if (byId.has("proton")) {
    const proton = byId.get("proton")!;
    if (proton.plan.id === "mail-plus" || proton.plan.id === "vpn-plus") {
      const currentINR = proton.indiaINR ?? 0;
      const unlimitedINR = billing === "monthly" ? 9.99 * 95 : (107.88 / 12) * 95; // approx INR at ~95/USD
      const savingsINR = Math.max(0, currentINR - unlimitedINR);
      bundles.push({
        id: "proton-unlimited-bundle",
        title: "Proton Unlimited covers everything",
        what: "Mail+, VPN, 500 GB Drive, Pass password manager and Calendar — all for the price of VPN Plus alone",
        matchedIds: ["proton"],
        bundleServiceId: "proton",
        savingsINR,
        priceNote: `Proton Unlimited · $9.99/mo ($7.99/mo annual) — same or lower price than standalone VPN Plus, adds Mail+, Drive & Pass`,
      });
    }
  }

  return bundles.filter((b) => b.matchedIds.length > 0);
}

function buildTips(analyses: ServiceAnalysis[], residence: CountryCode, billing: Billing): string[] {
  const tips: string[] = [];
  const byId = new Map(analyses.map((a) => [a.service.id, a]));
  const period = periodWord(billing);

  // 1. Apple One bundle — call out each included service that's separately selected
  if (byId.has("apple-one")) {
    const included: Record<string, string> = {
      "apple-music": "Apple Music",
      "apple-tv-plus": "Apple TV+",
      icloud: "iCloud+",
    };
    const duplicates = Object.entries(included)
      .filter(([id]) => byId.has(id))
      .map(([, name]) => name);
    if (duplicates.length) {
      tips.push(
        `Apple One already bundles ${duplicates.join(", ")} — you can drop ${
          duplicates.length === 1 ? "the standalone " + duplicates[0] : "those standalone subscriptions"
        } and pay once.`
      );
    }
  }

  // 2. Google AI Pro includes Google One 2TB — flag if both selected
  if (byId.has("google-ai") && byId.has("google-one")) {
    tips.push(
      "Google AI Pro (₹1,950/mo) bundles 2 TB of Google One storage. If you upgrade to Google AI Pro, your standalone Google One plan becomes redundant — the net cost of adding Gemini is roughly ₹1,300/mo after removing Google One."
    );
  }

  // 3. YouTube Premium includes YouTube Music — flag if Spotify or Apple Music also selected
  if (byId.has("youtube-premium")) {
    const musicDupes = ["spotify", "apple-music", "tidal", "amazon-music"].filter((id) => byId.has(id));
    if (musicDupes.length) {
      const names = musicDupes.map((id) => byId.get(id)!.service.name).join(" and ");
      tips.push(
        `YouTube Premium includes YouTube Music at no extra charge. You're also paying for ${names} — many users switch their primary music app to YouTube Music and cancel the standalone subscription.`
      );
    }
  }

  // 4. Claude + ChatGPT complement tip — routing advice
  if (byId.has("claude") && byId.has("chatgpt")) {
    tips.push(
      "You have both Claude and ChatGPT — a smart combo if you use them deliberately. Route long reasoning tasks, document analysis, and writing to Claude (200K context, stronger reasoning). Route DALL-E image generation, voice mode, browsing, and GPT plugins to ChatGPT. Avoid using both interchangeably for the same task."
    );
  }

  // 3a. Grok bundled in X Premium+
  if (byId.has("grok") && byId.has("x-premium") && tips.length < 7) {
    tips.push(
      "SuperGrok is included with X Premium+ ($22/mo) — if you're already on X Premium+, a standalone SuperGrok subscription is redundant. Check your X subscription tier before paying twice."
    );
  }

  // 3b. Kimi free tier nudge
  if (byId.has("kimi") && tips.length < 7) {
    tips.push(
      "Kimi AI's free tier is unusually generous — 2M token context with no hard message cap. Try the free tier for a month before committing to Kimi Pro ($9.99/mo); many users never need to upgrade."
    );
  }

  // 4a. Smart AI combo — Claude Pro + ChatGPT Go
  if (byId.has("claude") && byId.has("chatgpt")) {
    const chatgptA = byId.get("chatgpt")!;
    if (chatgptA.plan.id === "plus" || chatgptA.plan.id === "pro") {
      tips.push(
        "Smart combo: swap ChatGPT Plus ($20/mo) for ChatGPT Go (₹399/mo India-only) — keep Claude Pro for deep reasoning and DALL-E/voice through ChatGPT at roughly half the combined cost."
      );
    }
  }

  // 4b. Free tier nudge for lightly-used services
  const freeEligible: Record<string, string> = {
    notion: "Notion Free covers unlimited personal pages and web clips — Paid is needed only for teams or offline access. If you're a solo user, consider downgrading.",
    canva: "Canva Free handles most personal design work. Pro adds brand kits and premium elements — worth it only if you use it professionally.",
    grammarly: "Grammarly Free catches grammar and spelling. Premium adds tone and clarity — worth it only for heavy professional writers.",
    spotify: "Spotify Free (with ads) is usable for casual listeners. If you rarely use it actively, the free tier may be enough.",
  };
  for (const [id, msg] of Object.entries(freeEligible)) {
    if (byId.has(id) && tips.length < 7) {
      tips.push(msg);
      break; // one free-tier nudge is enough
    }
  }

  // 4c. Amazon Prime Channels consolidation
  if (byId.has("amazon-prime") && tips.length < 7) {
    const otherStreaming = ["netflix", "disney-plus", "max", "crunchyroll"].filter((id) => byId.has(id));
    if (otherStreaming.length >= 1) {
      tips.push(
        "Amazon Prime Video Channels lets you add Paramount+, Lionsgate Play, Eros Now and others through a single Prime subscription — often cheaper than subscribing directly. Check if any of your other services are available as Prime Channels."
      );
    }
  }

  // 4d. Crunchyroll + Netflix anime overlap
  if (byId.has("crunchyroll") && byId.has("netflix") && tips.length < 7) {
    tips.push(
      "Netflix carries a curated anime slate (Demon Slayer, Attack on Titan S4, One Piece remake) but Crunchyroll has 5× the catalogue and simulcasts within hours of Japan airing. If you only watch 2–3 popular titles that Netflix already has, you may not need Crunchyroll."
    );
  }

  // 5. Claude Max tier warning — token burn
  const claudeAnalysis = byId.get("claude");
  if (claudeAnalysis && (claudeAnalysis.plan.id === "max5" || claudeAnalysis.plan.id === "max20")) {
    tips.push(
      `You're on Claude ${claudeAnalysis.plan.label} ($${Math.round(claudeAnalysis.localINR / 95)}/mo) — a heavy-usage tier. Claude Max burns tokens fast on large context tasks. Consider pairing it with a lighter service (Perplexity Pro for web lookups, ChatGPT Go for quick queries) to avoid wasting Claude's premium capacity on tasks that don't need it.`
    );
  }

  // 6. Cursor makes Copilot redundant in-IDE
  if (byId.has("cursor") && byId.has("github-copilot")) {
    tips.push(
      "If Cursor is your primary IDE, GitHub Copilot's inline completion is redundant — Cursor's Tab completions use the same underlying models and integrate more deeply. Keep Copilot only if you also work in VS Code, JetBrains, or Neovim outside of Cursor."
    );
  }

  // 7. India-only cheaper tiers
  for (const a of analyses) {
    const cheaper = a.service.plans.find((p) => {
      const m = planIndiaMonthly(p);
      return p.indiaOnly && m != null && (a.indiaPrice == null || m < (a.indiaPrice ?? Infinity));
    });
    if (cheaper && tips.length < 7) {
      const m = planIndiaMonthly(cheaper)!;
      tips.push(
        `${a.service.name} has an India-only "${cheaper.label}" tier (₹${Math.round(m)}/mo)${
          cheaper.limitation ? ` — ${cheaper.limitation.toLowerCase()}` : ""
        }. Worth considering if its limits suit your usage.`
      );
    }
  }

  // 8. Annual billing nudge
  if (billing === "monthly") {
    const annualWins = analyses.filter((a) => {
      const p = a.service.plans.find((pl) => pl.id === a.plan.id)?.prices.IN;
      return p && p.monthly != null && p.annual != null && p.annual < p.monthly * 12;
    });
    if (annualWins.length >= 2) {
      tips.push(
        `${annualWins.length} of your picks offer annual billing discounts in India (e.g. ${annualWins
          .slice(0, 2)
          .map((a) => a.service.name)
          .join(", ")}) — toggle to Annual to see how much you'd save.`
      );
    }
  }

  // 9. Globally-priced services
  const global = analyses.filter((a) => a.service.switchMethod === "none");
  if (global.length >= 2) {
    tips.push(
      `${global.map((a) => a.service.name).slice(0, 3).join(", ")} ${
        global.length === 1 ? "is" : "are"
      } priced the same worldwide — no India arbitrage available. Keep ${global.length === 1 ? "it" : "them"} on local billing.`
    );
  }

  return tips.slice(0, 7);
}

export function summarizeStack(
  analyses: ServiceAnalysis[],
  residence: CountryCode,
  billing: Billing
): StackSummary {
  const groups = findOverlaps(analyses);
  const redundantINR = totalRedundantINR(groups);
  const overlaps = buildOverlapSummaries(groups, residence, billing);
  const bundles = buildBundleOpportunities(analyses, residence, billing);
  const tips = buildTips(analyses, residence, billing);

  // Headline counts only non-complementary groups as real waste
  const realWasteGroups = groups.filter((g) => g.worstVerdict !== "complementary");
  const complementaryGroups = groups.filter((g) => g.worstVerdict === "complementary");

  let headline: string;
  if (groups.length === 0) {
    headline = `No overlaps detected across your ${analyses.length} service${analyses.length === 1 ? "" : "s"} — each covers a different job.`;
  } else if (realWasteGroups.length === 0) {
    const names = complementaryGroups.map((g) => g.label).join(", ");
    headline = `Your overlaps in ${names} are complementary — the services do different enough jobs to justify keeping both. See the analysis below.`;
  } else {
    const dupCount = realWasteGroups.reduce((s, g) => s + g.items.length - 1, 0);
    const suffix = complementaryGroups.length > 0 ? ` (${complementaryGroups.length} other overlap${complementaryGroups.length > 1 ? "s" : ""} are complementary — see below).` : ".";
    headline = `${dupCount} redundant subscription${dupCount === 1 ? "" : "s"} found — consolidating frees ~${inrToLocal(redundantINR, residence)}/${periodWord(billing)}${suffix}`;
  }

  return { headline, overlaps, bundles, redundantINR, tips };
}
