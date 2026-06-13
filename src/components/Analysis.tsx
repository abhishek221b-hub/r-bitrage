import { BadgeCheck, FileBarChart2, Pencil, ShieldAlert, TrendingDown, Wallet } from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED, type CountryCode } from "@/data/countries";
import { PRICES_LAST_VERIFIED } from "@/data/services";
import {
  formatINR,
  inrToLocal,
  summarizePortfolio,
  type Billing,
  type ServiceAnalysis,
} from "@/lib/calc";
import { ServiceCard } from "./ServiceCard";

interface AnalysisProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  onBilling: (b: Billing) => void;
  onChangeSource: (id: string, code: CountryCode) => void;
  onEdit: () => void;
  onReport: () => void;
}

export function Analysis({
  analyses,
  residence,
  billing,
  onBilling,
  onChangeSource,
  onEdit,
  onReport,
}: AnalysisProps) {
  const summary = summarizePortfolio(analyses);
  const period = billing === "monthly" ? "mo" : "yr";
  const sorted = [...analyses].sort((a, b) => b.savingsINR - a.savingsINR);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6">
      {/* controls */}
      <section className="mt-8 flex flex-wrap items-center gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Your savings analysis
          </h2>
          <p className="text-sm text-slate-500">
            {summary.usedCount} services · based in {COUNTRIES[residence].name} · tweak any
            billing source below to re-run instantly.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div
            className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1"
            role="group"
            aria-label="Billing period"
          >
            {(["monthly", "annual"] as Billing[]).map((b) => (
              <button
                key={b}
                onClick={() => onBilling(b)}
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
            onClick={onEdit}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-card transition-colors duration-200 hover:border-slate-300 hover:text-slate-900"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button
            onClick={onReport}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl bg-saver px-4 py-2 text-sm font-semibold text-white shadow-glow transition-colors duration-200 hover:bg-saver-dim"
          >
            <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
            Report
          </button>
        </div>
      </section>

      {/* bento stats */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Your savings summary">
        <div className="glass animate-fade-up p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <Wallet className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
            Current spend
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">
            {formatINR(summary.localTotalINR)}
            <span className="text-sm font-normal text-slate-500">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {inrToLocal(summary.localTotalINR, residence)} in {COUNTRIES[residence].currency}
          </p>
        </div>

        <div
          className="glass animate-fade-up relative overflow-hidden border-emerald-200 p-5"
          style={{ animationDelay: "60ms" }}
        >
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
              : "Nothing to switch"}
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "180ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" />
            Keep as-is
          </div>
          <p className="font-display text-3xl font-bold text-slate-900">
            {summary.blocked.length + summary.parity.length}
            <span className="text-sm font-normal text-slate-500"> services</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {summary.blocked.length} geo-blocked · {summary.parity.length} no gain
          </p>
        </div>
      </section>

      {/* service grid */}
      <main className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((a, i) => (
          <ServiceCard
            key={a.service.id}
            analysis={a}
            billing={billing}
            onChangeSource={(code) => onChangeSource(a.service.id, code)}
            index={i}
          />
        ))}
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
