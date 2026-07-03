import { useEffect, useState } from "react";
import { patchFxRates } from "@/data/countries";

export interface LiveRates {
  USD: number;
  GBP: number;
  EUR: number;
  CAD: number;
  date: string;
  source: string;
}

/**
 * Fetches live FX rates from /api/fx-rates (Frankfurter via Vercel edge).
 * Patches COUNTRIES in-place so all downstream calc.ts calls use live rates.
 * Returns a ratesKey string that changes when rates arrive — add it to any
 * useMemo dep array that depends on FX rates to force recomputation.
 */
export function useFxRates(): { rates: LiveRates | null; ratesKey: string } {
  const [rates, setRates] = useState<LiveRates | null>(null);

  useEffect(() => {
    fetch("/api/fx-rates")
      .then((r) => {
        if (!r.ok) throw new Error(`FX API ${r.status}`);
        return r.json() as Promise<LiveRates>;
      })
      .then((data) => {
        patchFxRates(data);
        setRates(data);
      })
      .catch(() => {
        // Silently fall back to hardcoded rates in countries.ts
      });
  }, []);

  return {
    rates,
    ratesKey: rates ? `live-${rates.date}` : "fallback",
  };
}
