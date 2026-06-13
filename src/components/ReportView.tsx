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
    <div className="print-area fixed inset-0 z-50 overflow-y-auto bg-surface-100">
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
          <p className="eyebrow print-keep-color">₹-bitrage · Savings Report</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-surface-950 sm:text-5xl">
            Subscription arbitrage — {country.name} vs India
          </h1>
          <p className="mt-2 text-sm text-surface-600">
            Generated {today} · based in {country.name} · {summary.usedCount} services · billed{" "}
            {billing === "monthly" ? "monthly" : "annually"} · FX snapshot {FX_LAST_UPDATED}
          </p>
        </header>

        {/* headline numbers */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="glass p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-surface-600">
              <Wallet className="h-4 w-4" aria-hidden="true" /> Current spend
            </div>
            <p className="font-display text-2xl font-bold text-surface-950">
              {inrToLocal(summary.localTotalINR, residence)}
              <span className="text-sm font-normal text-surface-500">/{period}</span>
            </p>
            <p className="text-sm text-surface-500">{formatINR(summary.localTotalINR)} in INR</p>
          </div>
          <div className="glass p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-surface-600">
              <Zap className="h-4 w-4" aria-hidden="true" /> Optimized spend
            </div>
            <p className="font-display text-2xl font-bold text-surface-950">
              {inrToLocal(summary.optimizedTotalINR, residence)}
              <span className="text-sm font-normal text-surface-500">/{period}</span>
            </p>
            <p className="text-sm text-surface-500">{formatINR(summary.optimizedTotalINR)} in INR</p>
          </div>
          <div className="glass border-saver/30 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-saver print-keep-color">
              <Gem className="h-4 w-4" aria-hidden="true" /> You save
            </div>
            <p className="font-display text-2xl font-bold text-saver print-keep-color">
              {inrToLocal(summary.totalSavingsINR, residence)}
              <span className="text-sm font-normal opacity-70">/{period}</span>
            </p>
            <p className="text-sm text-surface-500">
              {formatINR(summary.totalSavingsINR)} · −{Math.round(summary.savingsPct)}%
            </p>
          </div>
        </div>

        {/* chart */}
        <section className="glass mb-8 p-6">
          <h2 className="mb-4 font-display text-xl font-semibold text-surface-950">Where the savings come from</h2>
          <SavingsChart analyses={analyses} />
        </section>

        {/* table */}
        <section className="glass mb-8 overflow-hidden">
          <h2 className="border-b border-surface-200 p-6 pb-4 font-display text-xl font-semibold text-surface-950">Full breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-surface-200 text-xs uppercase tracking-wide text-surface-500">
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
                    <tr key={a.service.id} className="border-b border-surface-200 last:border-0">
                      <td className="px-6 py-3">
                        <span className="font-medium text-surface-950">{a.service.name}</span>
                        <span className="ml-1.5 text-xs text-surface-500">{a.plan.label}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 text-surface-700">
                          <Flag code={a.fromCountry} className="h-3 w-5" />
                          {COUNTRIES[a.fromCountry].code}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-surface-700">
                        {a.localPrice != null ? formatMoney(a.localPrice, a.localCurrency) : "—"}
                      </td>
                      <td className="px-3 py-3 text-surface-700">
                        {a.indiaPrice != null ? formatMoney(a.indiaPrice, a.indiaCurrency) : "—"}
                      </td>
                      <td className={`px-3 py-3 font-medium ${win ? "text-saver print-keep-color" : "text-surface-500"}`}>
                        {win ? inrToLocal(a.savingsINR, residence) : "—"}
                      </td>
                      <td className="px-6 py-3 text-surface-600">{v.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* action plan summary */}
        <section className="glass mb-8 p-6">
          <h2 className="mb-4 font-display text-xl font-semibold text-surface-950">Action plan</h2>
          <div className="space-y-4 text-sm leading-relaxed text-surface-600">
            {summary.switchable.length > 0 && (
              <p>
                <span className="font-semibold text-saver print-keep-color">Switch ({summary.switchable.length}): </span>
                {summary.switchable.map((a) => a.service.name).join(", ")} — move these to Indian billing.
                You'll typically need an Indian payment method (UPI or an Indian card) and, for some
                services, an account-region or app-store change.
              </p>
            )}
            {summary.parity.length > 0 && (
              <p>
                <span className="font-semibold text-surface-700">Keep as-is ({summary.parity.length}): </span>
                {summary.parity.map((a) => a.service.name).join(", ")} — globally priced, marginal, or already
                on India billing.
              </p>
            )}
            {summary.blocked.length > 0 && (
              <p>
                <span className="font-semibold text-accent-rose print-keep-color">Geo-blocked ({summary.blocked.length}): </span>
                {summary.blocked.map((a) => a.service.name).join(", ")} — region-enforced or tied to local
                benefits. Not worth switching.
              </p>
            )}
          </div>
        </section>

        <p className="pb-10 text-xs leading-relaxed text-surface-500">
          Indicative published list prices as of {PRICES_LAST_VERIFIED}; taxes (GST/VAT) and promotional
          pricing may change totals. FX rates are mid-market snapshots. Switching billing country can affect
          refund rights, bundled perks and tax invoices, and assumes genuine ties to India (bank account,
          address). Re-verify on each provider's site and respect their terms of service. Not legal, tax, or
          financial advice.
        </p>
      </div>
    </div>
  );
}
