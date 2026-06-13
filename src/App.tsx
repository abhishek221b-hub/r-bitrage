import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  FileBarChart2,
  IndianRupee,
  Search,
  ShieldAlert,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED, RESIDENCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META, PRICES_LAST_VERIFIED, SERVICES, type Category } from "@/data/services";
import {
  analyzeService,
  formatINR,
  inrToLocal,
  summarizePortfolio,
  type Billing,
} from "@/lib/calc";
import { Flag } from "@/components/Flag";
import { Onboarding } from "@/components/Onboarding";
import { ReportView } from "@/components/ReportView";
import { ServiceCard } from "@/components/ServiceCard";

const STORAGE_KEY = "rupeewise-v1";

const DEFAULT_STACK = [
  "netflix",
  "spotify",
  "youtube-premium",
  "chatgpt-plus",
  "google-one",
  "amazon-prime",
  "linkedin-career",
];

const CATEGORIES: Category[] = ["music", "video", "ai", "cloud", "tools", "professional"];

interface PersistedState {
  residence: CountryCode | null;
  used: string[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PersistedState;
  } catch {
    /* corrupted state — fall through to defaults */
  }
  return { residence: null, used: DEFAULT_STACK };
}

export default function App() {
  const [{ residence, used }, setState] = useState<PersistedState>(loadState);
  const [billing, setBilling] = useState<Billing>("monthly");
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ residence, used }));
  }, [residence, used]);

  const usedSet = useMemo(() => new Set(used), [used]);

  const analyses = useMemo(() => {
    if (!residence) return [];
    return SERVICES.map((s) => analyzeService(s, residence, billing));
  }, [residence, billing]);

  const usedAnalyses = useMemo(
    () => analyses.filter((a) => usedSet.has(a.service.id)),
    [analyses, usedSet]
  );

  const summary = useMemo(() => summarizePortfolio(usedAnalyses), [usedAnalyses]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analyses
      .filter((a) => category === "all" || a.service.category === category)
      .filter(
        (a) =>
          q === "" ||
          a.service.name.toLowerCase().includes(q) ||
          a.service.tier.toLowerCase().includes(q)
      )
      .sort((a, b) => b.savingsINR - a.savingsINR);
  }, [analyses, category, query]);

  if (!residence) {
    return <Onboarding onSelect={(code) => setState((s) => ({ ...s, residence: code }))} />;
  }

  if (showReport) {
    return (
      <ReportView
        analyses={usedAnalyses}
        residence={residence}
        billing={billing}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const period = billing === "monthly" ? "mo" : "yr";

  const toggleUsed = (id: string) =>
    setState((s) => ({
      ...s,
      used: s.used.includes(id) ? s.used.filter((u) => u !== id) : [...s.used, id],
    }));

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 sm:px-6">
      {/* ── header ─────────────────────────────────────────── */}
      <header className="z-40 mt-4 sm:sticky sm:top-4">
        <div className="glass flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-saver-glow to-accent-cyan shadow-glow">
              <IndianRupee className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-base font-bold leading-tight text-slate-900">RupeeWise</p>
              <p className="text-[11px] leading-tight text-slate-500">NRI subscription arbitrage</p>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {/* country switcher */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1" role="group" aria-label="Residence country">
              {RESIDENCE_COUNTRIES.map((code) => (
                <button
                  key={code}
                  onClick={() => setState((s) => ({ ...s, residence: code }))}
                  aria-pressed={residence === code}
                  className={`focus-ring flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200 ${
                    residence === code
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Flag code={code} className="h-3.5 w-5" />
                  {code}
                </button>
              ))}
            </div>

            {/* billing toggle */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1" role="group" aria-label="Billing period">
              {(["monthly", "annual"] as Billing[]).map((b) => (
                <button
                  key={b}
                  onClick={() => setBilling(b)}
                  aria-pressed={billing === b}
                  className={`focus-ring cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors duration-200 ${
                    billing === b ? "bg-white text-saver shadow-sm" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowReport(true)}
              disabled={usedAnalyses.length === 0}
              className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl bg-saver px-4 py-2 text-sm font-semibold text-white shadow-glow transition-colors duration-200 hover:bg-saver-dim disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
              Report
            </button>
          </div>
        </div>
      </header>

      {/* ── bento stats ────────────────────────────────────── */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Your savings summary">
        <div className="glass animate-fade-up p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <Wallet className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
            Your stack ({summary.usedCount})
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">
            {formatINR(summary.localTotalINR)}
            <span className="text-sm font-normal text-slate-500">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {inrToLocal(summary.localTotalINR, residence)} at {COUNTRIES[residence].name} prices
          </p>
        </div>

        <div className="glass animate-fade-up relative overflow-hidden border-emerald-200 p-5" style={{ animationDelay: "60ms" }}>
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="mb-3 flex items-center gap-2 text-sm text-saver">
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
            Potential savings
          </div>
          <p className="font-display text-3xl font-bold text-saver">
            {formatINR(summary.totalSavingsINR)}
            <span className="text-sm font-normal text-saver/60">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {inrToLocal(summary.totalSavingsINR, residence)} · −{Math.round(summary.savingsPct)}% of your spend
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <BadgeCheck className="h-4 w-4 text-saver" aria-hidden="true" />
            Worth switching
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">
            {summary.switchable.length}
            <span className="text-sm font-normal text-slate-500"> of {summary.usedCount}</span>
          </p>
          <p className="mt-1 truncate text-sm text-slate-500">
            {summary.switchable.length > 0
              ? summary.switchable.map((a) => a.service.name).join(", ")
              : "Nothing to switch yet"}
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "180ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" />
            Keep local
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">
            {summary.blocked.length + summary.parity.length}
            <span className="text-sm font-normal text-slate-500"> services</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {summary.blocked.length} geo-blocked · {summary.parity.length} global pricing
          </p>
        </div>
      </section>

      {/* ── filters ────────────────────────────────────────── */}
      <section className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filters">
        <button
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`focus-ring cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
            category === "all"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
          }`}
        >
          All ({SERVICES.length})
        </button>
        {CATEGORIES.map((c) => {
          const count = SERVICES.filter((s) => s.category === c).length;
          return (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`focus-ring cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
                category === c
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              {CATEGORY_META[c].label} ({count})
            </button>
          );
        })}

        <div className="relative ml-auto w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            className="focus-ring w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-card placeholder:text-slate-400"
          />
        </div>
      </section>

      {/* ── services grid ──────────────────────────────────── */}
      <main className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((a, i) => (
          <ServiceCard
            key={a.service.id}
            analysis={a}
            residence={residence}
            billing={billing}
            used={usedSet.has(a.service.id)}
            onToggleUsed={() => toggleUsed(a.service.id)}
            index={i}
          />
        ))}
        {visible.length === 0 && (
          <p className="col-span-full py-16 text-center text-slate-500">
            No services match “{query}”.
          </p>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs leading-relaxed text-slate-400">
        Indicative list prices verified {PRICES_LAST_VERIFIED} · FX snapshot {FX_LAST_UPDATED} ($1 ≈ ₹
        {COUNTRIES.US.fxToINR}, £1 ≈ ₹{COUNTRIES.UK.fxToINR}, €1 ≈ ₹{COUNTRIES.DE.fxToINR}, C$1 ≈ ₹
        {COUNTRIES.CA.fxToINR}) · * estimated from the other billing period · Always re-verify
        pricing and provider terms before switching billing country.
      </footer>
    </div>
  );
}
