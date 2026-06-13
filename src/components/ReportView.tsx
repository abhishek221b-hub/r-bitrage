import { ArrowLeft, Printer, Gem, Wallet, Zap } from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED, type CountryCode } from "@/data/countries";
import { PRICES_LAST_VERIFIED } from "@/data/services";
import {
  formatINR,
  formatMoney,
  inrToLocal,
  summarizePortfolio,
  VERDICT_META,
  type Billing,
  type ServiceAnalysis,
} from "@/lib/calc";
import { Flag } from "./Flag";
import { SavingsChart } from "./SavingsChart";

interface ReportViewProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  onBack: () => void;
}

export function ReportView({ analyses, residence, billing, onBack }: ReportViewProps) {
  const summary = summarizePortfolio(analyses);
  const country = COUNTRIES[residence];
  const period = billing === "monthly" ? "month" : "year";
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const sorted = [...analyses].sort((a, b) => b.savingsINR - a.savingsINR);

  return (
    <div className="print-area fixed inset-0 z-50 overflow-y-auto bg-cream-200">
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        {/* toolbar */}
        <div className="no-print mb-8 flex items-center justify-between">
          <button onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
          </button>
          <button onClick={() => window.print()} className="btn-primary">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save PDF
          </button>
        </div>

        {/* header */}
        <header className="mb-8">
          <p className="eyebrow">RupeeWise · Savings Report</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Subscription arbitrage — {country.name} vs India
          </h1>
          <p className="mt-2 text-sm text-taupe">
            Generated {today} · based in {country.name} · {summary.usedCount} services · billed{" "}
            {billing === "monthly" ? "monthly" : "annually"} · FX snapshot {FX_LAST_UPDATED}
          </p>
        </header>

        {/* headline numbers */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-taupe">
              <Wallet className="h-4 w-4" aria-hidden="true" /> Current spend
            </div>
            <p className="font-display text-2xl font-semibold text-ink">
              {formatINR(summary.localTotalINR)}
              <span className="text-sm font-normal text-taupe-light">/{period}</span>
            </p>
            <p className="text-sm text-taupe-light">{inrToLocal(summary.localTotalINR, residence)}</p>
          </div>
          <div className="card p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-taupe">
              <Zap className="h-4 w-4" aria-hidden="true" /> Optimized spend
            </div>
            <p className="font-display text-2xl font-semibold text-ink">
              {formatINR(summary.optimizedTotalINR)}
              <span className="text-sm font-normal text-taupe-light">/{period}</span>
            </p>
            <p className="text-sm text-taupe-light">{inrToLocal(summary.optimizedTotalINR, residence)}</p>
          </div>
          <div className="card border-gold/40 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-gold-dark">
              <Gem className="h-4 w-4" aria-hidden="true" /> You save
            </div>
            <p className="font-display text-2xl font-semibold text-sage">
              {formatINR(summary.totalSavingsINR)}
              <span className="text-sm font-normal opacity-70">/{period}</span>
            </p>
            <p className="text-sm text-taupe-light">
              {inrToLocal(summary.totalSavingsINR, residence)} · −{Math.round(summary.savingsPct)}%
            </p>
          </div>
        </div>

        {/* chart */}
        <section className="card mb-8 p-6">
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">Where the savings come from</h2>
          <SavingsChart analyses={analyses} />
        </section>

        {/* table */}
        <section className="card mb-8 overflow-hidden">
          <h2 className="border-b border-line p-6 pb-4 font-display text-xl font-semibold text-ink">Full breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wide text-taupe">
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-3 py-3 font-medium">From</th>
                  <th className="px-3 py-3 font-medium">Current</th>
                  <th className="px-3 py-3 font-medium">India</th>
                  <th className="px-3 py-3 font-medium">Saves/{period}</th>
                  <th className="px-6 py-3 font-medium">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((a) => {
                  const v = VERDICT_META[a.verdict];
                  const win = a.verdict === "switch" && a.savingsINR > 0;
                  return (
                    <tr key={a.service.id} className="border-b border-line-soft last:border-0">
                      <td className="px-6 py-3">
                        <span className="font-medium text-ink">{a.service.name}</span>
                        <span className="ml-1.5 text-xs text-taupe-light">{a.plan.label}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 text-taupe-dark">
                          <Flag code={a.fromCountry} className="h-3 w-5" />
                          {COUNTRIES[a.fromCountry].code}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-taupe-dark">
                        {a.localPrice != null ? formatMoney(a.localPrice, a.localCurrency) : "—"}
                      </td>
                      <td className="px-3 py-3 text-taupe-dark">
                        {a.indiaPrice != null ? formatMoney(a.indiaPrice, a.indiaCurrency) : "—"}
                      </td>
                      <td className={`px-3 py-3 font-medium ${win ? "text-sage" : "text-taupe-light"}`}>
                        {win ? formatINR(a.savingsINR) : "—"}
                      </td>
                      <td className="px-6 py-3 text-taupe">{v.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* action plan summary */}
        <section className="card mb-8 p-6">
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">Action plan</h2>
          <div className="space-y-4 text-sm leading-relaxed text-taupe-dark">
            {summary.switchable.length > 0 && (
              <p>
                <span className="font-semibold text-sage">Switch ({summary.switchable.length}): </span>
                {summary.switchable.map((a) => a.service.name).join(", ")} — move these to Indian billing.
                You'll typically need an Indian payment method (UPI or an Indian card) and, for some
                services, an account-region or app-store change.
              </p>
            )}
            {summary.parity.length > 0 && (
              <p>
                <span className="font-semibold text-ink">Keep as-is ({summary.parity.length}): </span>
                {summary.parity.map((a) => a.service.name).join(", ")} — globally priced, marginal, or
                already on India billing.
              </p>
            )}
            {summary.blocked.length > 0 && (
              <p>
                <span className="font-semibold text-clay">Geo-blocked ({summary.blocked.length}): </span>
                {summary.blocked.map((a) => a.service.name).join(", ")} — region-enforced or tied to local
                benefits. Not worth switching.
              </p>
            )}
          </div>
        </section>

        <p className="pb-10 text-xs leading-relaxed text-taupe-light">
          Indicative published list prices as of {PRICES_LAST_VERIFIED}; taxes (GST/VAT) and promotional
          pricing may change totals. FX rates are mid-market snapshots. Switching billing country can
          affect refund rights, bundled perks and tax invoices, and assumes genuine ties to India (bank
          account, address). Re-verify on each provider's site and respect their terms of service. Not
          legal, tax, or financial advice.
        </p>
      </div>
    </div>
  );
}
