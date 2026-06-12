import { ArrowLeft, Printer, TrendingDown, Wallet, Zap } from "lucide-react";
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
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const sorted = [...analyses].sort((a, b) => b.savingsINR - a.savingsINR);

  return (
    <div className="print-area fixed inset-0 z-50 overflow-y-auto bg-ink-950">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
        {/* toolbar */}
        <div className="no-print mb-8 flex items-center justify-between">
          <button
            onClick={onBack}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-300 transition-colors duration-200 hover:border-white/20 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-lg bg-saver px-4 py-2 text-sm font-semibold text-ink-950 shadow-glow transition-colors duration-200 hover:bg-saver-glow"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>

        {/* header */}
        <header className="mb-8">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-saver print-keep-color">
            RupeeWise · Savings Report
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Subscription arbitrage — {country.name} vs India
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Generated {today} · {summary.usedCount} services in your stack · billed{" "}
            {billing === "monthly" ? "monthly" : "annually"} · FX {FX_LAST_UPDATED} (
            {country.symbol}1 ≈ ₹{country.fxToINR})
          </p>
        </header>

        {/* headline numbers */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="glass p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Wallet className="h-4 w-4" aria-hidden="true" /> Current spend
            </div>
            <p className="font-display text-2xl font-bold text-white">
              {formatINR(summary.localTotalINR)}
              <span className="text-sm font-normal text-slate-500">/{period}</span>
            </p>
            <p className="text-sm text-slate-500">{inrToLocal(summary.localTotalINR, residence)}</p>
          </div>
          <div className="glass p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Zap className="h-4 w-4" aria-hidden="true" /> Optimized spend
            </div>
            <p className="font-display text-2xl font-bold text-white">
              {formatINR(summary.optimizedTotalINR)}
              <span className="text-sm font-normal text-slate-500">/{period}</span>
            </p>
            <p className="text-sm text-slate-500">{inrToLocal(summary.optimizedTotalINR, residence)}</p>
          </div>
          <div className="glass border-saver/30 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-saver print-keep-color">
              <TrendingDown className="h-4 w-4" aria-hidden="true" /> You save
            </div>
            <p className="font-display text-2xl font-bold text-saver print-keep-color">
              {formatINR(summary.totalSavingsINR)}
              <span className="text-sm font-normal opacity-70">/{period}</span>
            </p>
            <p className="text-sm text-slate-500">
              {inrToLocal(summary.totalSavingsINR, residence)} · −{Math.round(summary.savingsPct)}%
            </p>
          </div>
        </div>

        {/* chart */}
        <section className="glass mb-8 p-6">
          <h2 className="font-display mb-4 text-lg font-semibold text-white">
            Where the savings come from
          </h2>
          <SavingsChart analyses={analyses} />
        </section>

        {/* table */}
        <section className="glass mb-8 overflow-hidden">
          <h2 className="font-display border-b border-white/[0.08] p-6 pb-4 text-lg font-semibold text-white">
            Full breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-3 py-3 font-medium">{country.code} price</th>
                  <th className="px-3 py-3 font-medium">India price</th>
                  <th className="px-3 py-3 font-medium">Savings/{period}</th>
                  <th className="px-6 py-3 font-medium">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((a) => {
                  const v = VERDICT_META[a.verdict];
                  return (
                    <tr key={a.service.id} className="border-b border-white/[0.04] last:border-0">
                      <td className="px-6 py-3">
                        <span className="font-medium text-white">{a.service.name}</span>
                        <span className="ml-1.5 text-xs text-slate-500">{a.service.tier}</span>
                      </td>
                      <td className="px-3 py-3 text-slate-300">
                        {a.localPrice != null ? formatMoney(a.localPrice, a.localCurrency) : "—"}
                      </td>
                      <td className="px-3 py-3 text-slate-300">
                        {a.indiaPrice != null ? formatMoney(a.indiaPrice, a.indiaCurrency) : "—"}
                      </td>
                      <td
                        className={`px-3 py-3 font-medium ${
                          a.verdict === "switch" && a.savingsINR > 0 ? "text-saver print-keep-color" : "text-slate-500"
                        }`}
                      >
                        {a.verdict === "switch" && a.savingsINR > 0 ? formatINR(a.savingsINR) : "—"}
                      </td>
                      <td className="px-6 py-3 text-slate-400">{v.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* action plan */}
        <section className="glass mb-8 p-6">
          <h2 className="font-display mb-4 text-lg font-semibold text-white">Action plan</h2>
          <div className="space-y-4 text-sm leading-relaxed text-slate-400">
            {summary.switchable.length > 0 && (
              <p>
                <span className="font-semibold text-saver print-keep-color">Switch ({summary.switchable.length}): </span>
                {summary.switchable.map((a) => a.service.name).join(", ")} — move these to
                Indian billing. You'll typically need an Indian payment method (UPI or an
                Indian card) and, for Google/Apple services, an account-region change.
              </p>
            )}
            {summary.parity.length > 0 && (
              <p>
                <span className="font-semibold text-slate-200">
                  Keep local ({summary.parity.length}):{" "}
                </span>
                {summary.parity.map((a) => a.service.name).join(", ")} — globally priced or
                marginal savings. Staying on local billing keeps you compliant and avoids
                account headaches for near-zero upside.
              </p>
            )}
            {summary.blocked.length > 0 && (
              <p>
                <span className="font-semibold text-accent-rose print-keep-color">
                  Geo-blocked ({summary.blocked.length}):{" "}
                </span>
                {summary.blocked.map((a) => a.service.name).join(", ")} — actively
                region-enforced or tied to local benefits. Switching these breaks the
                service or violates terms. Not worth it.
              </p>
            )}
          </div>
        </section>

        <p className="pb-10 text-xs leading-relaxed text-slate-600">
          Indicative published list prices as of {PRICES_LAST_VERIFIED}; taxes (GST/VAT) and
          promotional pricing may change totals. FX rates are mid-market snapshots. Switching
          billing country can affect refund rights, bundled perks and tax invoices — re-verify
          on each provider's site, and respect their terms of service. This report is not
          financial advice.
        </p>
      </div>
    </div>
  );
}
