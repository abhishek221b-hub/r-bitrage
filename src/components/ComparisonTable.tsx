import { useMemo } from "react";
import { TrendingDown } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { SERVICES } from "@/data/services";
import { analyzeService, formatMoney } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";
import { Flag } from "./Flag";

/** Popular services with well-known India discounts (default tier). */
const POPULAR = [
  "youtube-premium",
  "spotify",
  "apple-music",
  "audible",
  "canva",
  "linkedin",
  "google-one",
  "apple-one",
  "microsoft-365",
  "tidal",
];

interface ComparisonTableProps {
  country: CountryCode;
}

export function ComparisonTable({ country }: ComparisonTableProps) {
  const rows = useMemo(() => {
    return POPULAR.map((id) => SERVICES.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => analyzeService(s, undefined, country, "monthly"))
      .filter((a) => a.localPrice != null && a.indiaPrice != null && a.savingsPct > 5)
      .sort((a, b) => b.savingsPct - a.savingsPct)
      .slice(0, 8);
  }, [country]);

  if (rows.length === 0) return null;
  const maxPct = Math.max(...rows.map((r) => r.savingsPct));
  const c = COUNTRIES[country];

  return (
    <section className="glass animate-fade-up mt-16 overflow-hidden p-6 sm:p-8" aria-label="India price comparison">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">The India advantage</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-surface-950 sm:text-3xl">
            How much cheaper is India?
          </h3>
          <p className="mt-1 text-sm text-surface-600">
            Standard tiers, monthly — {c.name} list price vs India.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-saver/30 bg-saver/10 px-3 py-1 text-sm font-medium text-saver-dim">
          <Flag code={country} className="h-3 w-5" /> {c.currency}
          <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" /> ₹
        </span>
      </div>

      <div className="mt-6 space-y-2">
        {rows.map((a, i) => (
          <div
            key={a.service.id}
            className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl border border-surface-200 bg-white/50 p-3 sm:grid-cols-[1.4fr_1fr_1fr_1.2fr]"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            {/* service */}
            <div className="flex min-w-0 items-center gap-2.5">
              <BrandIcon slug={a.service.iconSlug} monogram={a.service.monogram} color={a.service.brandColor} size={32} />
              <span className="truncate font-display text-sm font-semibold text-surface-950">{a.service.name}</span>
            </div>

            {/* prices (hidden on xs, shown sm+) */}
            <div className="hidden text-sm text-surface-500 line-through sm:block">
              {formatMoney(a.localPrice!, a.localCurrency)}
            </div>
            <div className="hidden font-display text-sm font-semibold text-surface-900 sm:block">
              {formatMoney(a.indiaPrice!, a.indiaCurrency)}
            </div>

            {/* savings bar + pct */}
            <div className="flex items-center justify-end gap-2 sm:justify-start">
              <div className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-surface-200 sm:block">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-saver to-accent-cyan"
                  style={{ width: `${(a.savingsPct / maxPct) * 100}%` }}
                />
              </div>
              <span className="shrink-0 rounded-md bg-saver/12 px-2 py-0.5 text-sm font-bold text-saver-dim">
                {Math.round(a.savingsPct)}% off
              </span>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-surface-400">
        Indicative list prices · converted at current FX · individual/standard tiers. Geo-blocked
        services (Netflix, Prime, Disney+/JioHotstar) are excluded — they can't be switched.
      </p>
    </section>
  );
}
