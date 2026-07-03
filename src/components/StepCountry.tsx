import { ArrowRight, Compass } from "lucide-react";
import { COUNTRIES, RESIDENCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { SERVICES, PRICES_LAST_VERIFIED } from "@/data/services";
import { ComparisonTable } from "./ComparisonTable";
import { Flag } from "./Flag";

interface StepCountryProps {
  value: CountryCode | null;
  onSelect: (code: CountryCode) => void;
  onContinue: () => void;
}

export function StepCountry({ value, onSelect, onContinue }: StepCountryProps) {
  return (
    <div className="relative mx-auto w-full max-w-5xl px-5 pb-24 pt-14 sm:pt-20">
      <div className="text-center">
        <div className="animate-fade-up mb-6 flex items-center justify-center">
          <span
            className="font-display text-5xl font-bold bg-gradient-to-r from-[#6ee7b7] via-[#10b981] to-[#34d399] bg-clip-text text-transparent"
            style={{ textShadow: "0 0 10px rgba(52,211,153,0.25)" }}
          >
            ₹-bitrage
          </span>
        </div>
        <p className="eyebrow animate-fade-up" style={{ animationDelay: "30ms" }}>
          Subscription arbitrage · for NRIs
        </p>

        <h1
          className="animate-fade-up mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight text-surface-950 sm:text-7xl"
          style={{ animationDelay: "60ms" }}
        >
          Your subscriptions,
          <br />
          <span className="bg-gradient-to-r from-saver via-accent-cyan to-accent-violet bg-clip-text text-transparent">
            at Indian prices.
          </span>
        </h1>

        <p
          className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-surface-600"
          style={{ animationDelay: "120ms" }}
        >
          In a few quick steps we compare what you pay for streaming, AI, cloud and
          productivity subscriptions against Indian pricing — then hand you a plan to
          capture the savings, properly.
        </p>

        <div
          className="animate-fade-up mt-6 inline-flex items-center gap-2 rounded-full border border-surface-200 bg-white/60 px-4 py-1.5 text-sm text-surface-700 backdrop-blur"
          style={{ animationDelay: "150ms" }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-saver" aria-hidden="true" />
          {SERVICES.length} services · 5 countries · prices verified {PRICES_LAST_VERIFIED}
        </div>
      </div>

      <div className="animate-fade-up mt-14" style={{ animationDelay: "200ms" }}>
        <div className="mb-5 flex items-center justify-center gap-3 text-center">
          <span className="h-px w-8 bg-surface-300" aria-hidden="true" />
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-surface-600">
            <Compass className="h-4 w-4 text-saver" aria-hidden="true" />
            Step 1 — where are you based?
          </p>
          <span className="h-px w-8 bg-surface-300" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {RESIDENCE_COUNTRIES.map((code, i) => {
            const c = COUNTRIES[code];
            const active = value === code;
            const btn = (
              <button
                key={code}
                onClick={() => onSelect(code)}
                aria-pressed={active}
                className={`glass glass-hover focus-ring animate-fade-up flex h-full w-full cursor-pointer flex-col items-center justify-center gap-3 px-4 py-7 transition-all duration-300 ${
                  active ? "rounded-[14px] bg-white/90" : ""
                }`}
                style={{ animationDelay: `${240 + i * 70}ms` }}
              >
                <Flag code={code} className="h-9 w-14" />
                <span className="font-display text-lg font-semibold text-surface-950">{c.name}</span>
                <span className={`text-sm font-medium ${active ? "text-saver" : "text-surface-500"}`}>{c.currency} → INR</span>
              </button>
            );
            return active ? (
              <div
                key={code}
                className="animate-fade-up rounded-2xl p-[2px] h-full"
                style={{
                  background: "linear-gradient(135deg, #a78bfa, #f59e0b, #34d399, #60a5fa)",
                  animationDelay: `${240 + i * 70}ms`,
                }}
              >
                {btn}
              </div>
            ) : (
              <div key={code} className="animate-fade-up h-full" style={{ animationDelay: `${240 + i * 70}ms` }}>
                {btn}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-12 flex justify-center">
        <button
          onClick={onContinue}
          disabled={!value}
          className={`animate-fade-up px-7 py-3 text-base transition-all duration-300 ${value ? "btn-primary shadow-glow" : "btn-primary opacity-40 cursor-not-allowed"}`}
          style={{ animationDelay: "540ms" }}
        >
          Begin
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <ComparisonTable />
    </div>
  );
}
