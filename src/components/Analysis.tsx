import { ArrowRight, BadgeCheck, FileText, Gem, Pencil, ShieldAlert, Wallet } from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED, type CountryCode } from "@/data/countries";
import { PRICES_LAST_VERIFIED } from "@/data/services";
import { formatINR, inrToLocal, summarizePortfolio, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { ServiceCard } from "./ServiceCard";

interface AnalysisProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  onBilling: (b: Billing) => void;
  onChangeSource: (id: string, code: CountryCode) => void;
  onChangePlan: (id: string, planId: string) => void;
  onEdit: () => void;
  onReport: () => void;
  onPlan: () => void;
}

export function Analysis({
  analyses,
  residence,
  billing,
  onBilling,
  onChangeSource,
  onChangePlan,
  onEdit,
  onReport,
  onPlan,
}: AnalysisProps) {
  const summary = summarizePortfolio(analyses);
  const period = billing === "monthly" ? "mo" : "yr";
  const sorted = [...analyses].sort((a, b) => b.savingsINR - a.savingsINR);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-6">
      {/* controls */}
      <section className="mt-9 flex flex-wrap items-end gap-4">
        <div className="animate-fade-up">
          <p className="eyebrow">Step 4 — your savings</p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-surface-950 sm:text-5xl">A clearer picture.</h2>
          <p className="mt-2 text-surface-600">
            {summary.usedCount} services · based in {COUNTRIES[residence].name} · adjust any tier or
            billing source below to re-run instantly.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-surface-200 bg-white/60 p-1" role="group" aria-label="Billing period">
            {(["monthly", "annual"] as Billing[]).map((b) => (
              <button
                key={b}
                onClick={() => onBilling(b)}
                aria-pressed={billing === b}
                className={`focus-ring cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors duration-200 ${
                  billing === b ? "liquid-glass rounded-lg text-saver" : "text-surface-500 hover:text-surface-800"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <button onClick={onEdit} className="btn-ghost">
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button onClick={onReport} className="btn-ghost">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Report
          </button>
        </div>
      </section>

      {/* bento stats */}
      <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Savings summary">
        <div className="glass animate-fade-up p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <Wallet className="h-4 w-4 text-accent-cyan" aria-hidden="true" /> Current spend
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {formatINR(summary.localTotalINR)}
            <span className="text-sm font-normal text-surface-500">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">
            {inrToLocal(summary.localTotalINR, residence)} in {COUNTRIES[residence].currency}
          </p>
        </div>

        <div className="glass animate-fade-up relative overflow-hidden border-saver/25 p-5" style={{ animationDelay: "60ms" }}>
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-saver/10 blur-2xl" aria-hidden="true" />
          <div className="mb-3 flex items-center gap-2 text-sm text-saver">
            <Gem className="h-4 w-4" aria-hidden="true" /> Potential savings
          </div>
          <p className="font-display text-3xl font-bold text-saver">
            {formatINR(summary.totalSavingsINR)}
            <span className="text-sm font-normal text-saver/50">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">
            {inrToLocal(summary.totalSavingsINR, residence)} · −{Math.round(summary.savingsPct)}% of spend
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <BadgeCheck className="h-4 w-4 text-saver" aria-hidden="true" /> Worth switching
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {summary.switchable.length}
            <span className="text-sm font-normal text-surface-500">of {summary.usedCount}</span>
          </p>
          <p className="mt-1 truncate text-sm text-surface-500">
            {summary.switchable.length > 0 ? summary.switchable.map((a) => a.service.name).join(", ") : "Nothing to switch"}
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "180ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" /> Keep as-is
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {summary.blocked.length + summary.parity.length}
            <span className="text-sm font-normal text-surface-500">services</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">
            {summary.blocked.length} geo-blocked · {summary.parity.length} no gain
          </p>
        </div>
      </section>

      {/* CTA to action plan */}
      {summary.switchable.length > 0 && (
        <div className="glass animate-fade-up mt-4 flex flex-col items-start justify-between gap-3 border-saver/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-semibold text-surface-950">Ready to capture it?</p>
            <p className="text-sm text-surface-600">
              Get a step-by-step plan to move {summary.switchable.length} subscription
              {summary.switchable.length > 1 ? "s" : ""} to Indian billing — the right way.
            </p>
          </div>
          <button onClick={onPlan} className="btn-primary shrink-0">
            Build my action plan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* service grid */}
      <main className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((a, i) => (
          <ServiceCard
            key={a.service.id}
            analysis={a}
            billing={billing}
            onChangeSource={(code) => onChangeSource(a.service.id, code)}
            onChangePlan={(planId) => onChangePlan(a.service.id, planId)}
            index={i}
          />
        ))}
      </main>

      <footer className="mt-12 border-t border-surface-200 pt-6 text-center text-xs leading-relaxed text-surface-500">
        Indicative list prices verified {PRICES_LAST_VERIFIED} · FX snapshot {FX_LAST_UPDATED} ($1 ≈ ₹
        {COUNTRIES.US.fxToINR}, £1 ≈ ₹{COUNTRIES.UK.fxToINR}, €1 ≈ ₹{COUNTRIES.DE.fxToINR}, C$1 ≈ ₹
        {COUNTRIES.CA.fxToINR}) · * estimated from the other billing period · Always re-verify
        pricing and provider terms before switching billing country.
      </footer>
    </div>
  );
}
