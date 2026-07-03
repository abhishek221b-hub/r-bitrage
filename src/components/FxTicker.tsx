import { TrendingDown, TrendingUp } from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED_MUT, RESIDENCE_COUNTRIES } from "@/data/countries";
import type { LiveRates } from "@/hooks/useFxRates";
import { Flag } from "./Flag";

interface TickerItemProps {
  code: (typeof RESIDENCE_COUNTRIES)[number];
  live: LiveRates | null;
}

function TickerItem({ code, live }: TickerItemProps) {
  const c = COUNTRIES[code];
  // Use live rate if available, else COUNTRIES (which may already be patched)
  const rate = live ? live[c.currency as keyof LiveRates] as number : c.fxToINR;
  const up = c.fxChangePct >= 0;
  return (
    <span className="mx-5 inline-flex items-center gap-2 text-sm">
      <Flag code={code} className="h-3 w-5" />
      <span className="font-semibold text-surface-700">{c.currency}/INR</span>
      <span className="font-display font-semibold tabular-nums text-surface-950">
        ₹{rate.toFixed(2)}
      </span>
      {!live && (
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums ${
            up ? "bg-saver/12 text-saver" : "bg-accent-rose/12 text-accent-rose"
          }`}
        >
          {up ? <TrendingUp className="h-3 w-3" aria-hidden="true" /> : <TrendingDown className="h-3 w-3" aria-hidden="true" />}
          {up ? "+" : ""}
          {c.fxChangePct.toFixed(2)}%
        </span>
      )}
    </span>
  );
}

interface FxTickerProps {
  live?: LiveRates | null;
}

/** Slim scrolling FX rates strip (mid-market reference rates, indicative). */
export function FxTicker({ live }: FxTickerProps = {}) {
  const label = live ? `ECB · ${live.date}` : `est. ${FX_LAST_UPDATED_MUT.value}`;

  const sequence = (
    <>
      {RESIDENCE_COUNTRIES.map((code) => (
        <TickerItem key={code} code={code} live={live ?? null} />
      ))}
      <span className="mx-5 inline-flex items-center gap-1.5 text-xs text-surface-500">
        <span className="h-1 w-1 rounded-full bg-surface-300" aria-hidden="true" />
        Mid-market · indicative
      </span>
    </>
  );

  return (
    <div className="fx-marquee glass relative mt-3 flex items-stretch overflow-hidden rounded-xl px-0 py-2">
      {/* leading badge */}
      <div className="z-10 flex shrink-0 items-center gap-2 border-r border-white/50 bg-white/40 px-3 backdrop-blur">
        <span className={`h-2 w-2 rounded-full ${live ? "bg-saver" : "bg-accent-amber"} pulse-dot`} aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-wider text-surface-700">FX</span>
        <span className="hidden text-xs text-surface-500 sm:inline">{label}</span>
      </div>

      {/* marquee */}
      <div className="relative flex-1 overflow-hidden" aria-label="Live currency rates against the Indian rupee">
        <div className="fx-track items-center py-0.5">
          {sequence}
          {sequence}
        </div>
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white/60 to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white/60 to-transparent" aria-hidden="true" />
      </div>
    </div>
  );
}
