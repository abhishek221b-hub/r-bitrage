import { useMemo } from "react";
import { TrendingDown } from "lucide-react";
import { COUNTRIES, RESIDENCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { SERVICES } from "@/data/services";
import { analyzeService, formatMoney } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";
import { Flag } from "./Flag";

const POPULAR = [
  "youtube-premium",
  "spotify",
  "apple-music",
  "canva",
  "linkedin",
  "google-one",
  "microsoft-365",
  "audible",
];

const SHOW_COUNTRIES: CountryCode[] = RESIDENCE_COUNTRIES; // US, UK, DE, CA

export function ComparisonTable() {
  const rows = useMemo(() => {
    return POPULAR.map((id) => SERVICES.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => {
        const byCountry = Object.fromEntries(
          SHOW_COUNTRIES.map((cc) => [cc, analyzeService(s, undefined, cc, "monthly")])
        ) as Record<CountryCode, ReturnType<typeof analyzeService>>;
        const indiaAnalysis = analyzeService(s, undefined, "IN", "monthly");
        const validSavings = SHOW_COUNTRIES.map((cc) => byCountry[cc].savingsPct).filter((p) => p > 0);
        const avgSavingsPct = validSavings.length > 0 ? validSavings.reduce((a, b) => a + b, 0) / validSavings.length : 0;
        return { service: s, byCountry, indiaAnalysis, avgSavingsPct };
      })
      .filter((r) => r.avgSavingsPct > 5)
      .sort((a, b) => b.avgSavingsPct - a.avgSavingsPct);
  }, []);

  if (rows.length === 0) return null;

  return (
    <section className="glass animate-fade-up mt-16 overflow-hidden p-5 sm:p-7" aria-label="India price comparison">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="eyebrow">The India advantage</p>
          <h3 className="mt-1 font-display text-xl font-bold text-surface-950 sm:text-2xl">
            How much cheaper is India?
          </h3>
          <p className="mt-0.5 text-sm text-surface-500">Monthly · standard tier · converted at current FX</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-saver/30 bg-saver/10 px-3 py-1 text-sm font-medium text-saver-dim">
          <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" /> avg 60–90% off
        </span>
      </div>

      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[540px] text-sm">
          <thead>
            <tr className="border-b border-surface-200">
              <th className="pb-2 text-left font-semibold text-surface-500 w-[160px]">Service</th>
              {SHOW_COUNTRIES.map((cc) => (
                <th key={cc} className="pb-2 text-right font-semibold text-surface-500">
                  <span className="inline-flex items-center justify-end gap-1">
                    <Flag code={cc} className="h-3 w-4.5" />
                    {COUNTRIES[cc].code}
                  </span>
                </th>
              ))}
              <th className="pb-2 text-right font-semibold text-saver-dim">
                <span className="inline-flex items-center justify-end gap-1">
                  <Flag code="IN" className="h-3 w-4.5" />
                  IN
                </span>
              </th>
              <th className="pb-2 text-right font-semibold text-surface-500">Avg saved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {rows.map((r) => (
              <tr key={r.service.id} className="hover:bg-white/40 transition-colors">
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <BrandIcon slug={r.service.iconSlug} monogram={r.service.monogram} color={r.service.brandColor} size={24} />
                    <span className="truncate font-display font-semibold text-surface-950 text-xs sm:text-sm">{r.service.name}</span>
                  </div>
                </td>
                {SHOW_COUNTRIES.map((cc) => {
                  const a = r.byCountry[cc];
                  return (
                    <td key={cc} className="py-2.5 text-right text-surface-500 tabular-nums">
                      {a.localPrice != null ? formatMoney(a.localPrice, a.localCurrency) : "—"}
                    </td>
                  );
                })}
                <td className="py-2.5 text-right font-semibold text-saver-dim tabular-nums">
                  {r.indiaAnalysis.indiaPrice != null
                    ? formatMoney(r.indiaAnalysis.indiaPrice, r.indiaAnalysis.indiaCurrency)
                    : "—"}
                </td>
                <td className="py-2.5 text-right">
                  <span className="inline-block rounded-md bg-saver/12 px-2 py-0.5 text-xs font-bold text-saver-dim">
                    ~{Math.round(r.avgSavingsPct)}% off
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-surface-400">
        Indicative list prices · converted at current FX · individual/standard tiers. Geo-blocked services excluded.
      </p>
    </section>
  );
}
