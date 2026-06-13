import { ArrowRight, Globe2, Sparkles } from "lucide-react";
import { COUNTRIES, RESIDENCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { SERVICES, PRICES_LAST_VERIFIED } from "@/data/services";
import { Flag } from "./Flag";

interface StepCountryProps {
  value: CountryCode | null;
  onSelect: (code: CountryCode) => void;
  onContinue: () => void;
}

export function StepCountry({ value, onSelect, onContinue }: StepCountryProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-12 text-center sm:pt-16">
      <div className="animate-fade-up mb-8 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-1.5 text-sm text-slate-600 shadow-card backdrop-blur">
        <Sparkles className="h-4 w-4 text-saver" aria-hidden="true" />
        {SERVICES.length} services · 5 countries · prices verified {PRICES_LAST_VERIFIED}
      </div>

      <h1
        className="animate-fade-up font-display text-5xl font-bold leading-tight tracking-tight text-slate-900 sm:text-6xl"
        style={{ animationDelay: "60ms" }}
      >
        Your subscriptions,
        <br />
        <span className="bg-gradient-to-r from-saver-glow via-accent-cyan to-accent-violet bg-clip-text text-transparent">
          at Indian prices.
        </span>
      </h1>

      <p
        className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600"
        style={{ animationDelay: "120ms" }}
      >
        In three quick steps we'll compare what you pay for streaming, AI, cloud
        and productivity subscriptions against Indian pricing — and show exactly
        how much you could save.
      </p>

      <div className="animate-fade-up mt-12" style={{ animationDelay: "180ms" }}>
        <p className="mb-4 flex items-center justify-center gap-2 text-sm font-medium uppercase tracking-widest text-slate-500">
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          Step 1 — where are you based?
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RESIDENCE_COUNTRIES.map((code, i) => {
            const c = COUNTRIES[code];
            const active = value === code;
            return (
              <button
                key={code}
                onClick={() => onSelect(code)}
                aria-pressed={active}
                className={`glass glass-hover focus-ring group animate-fade-up flex cursor-pointer flex-col items-center gap-3 px-4 py-6 ${
                  active ? "border-saver ring-2 ring-saver/30" : ""
                }`}
                style={{ animationDelay: `${220 + i * 60}ms` }}
              >
                <Flag code={code} className="h-8 w-12" />
                <span className="font-display text-base font-semibold text-slate-900">{c.name}</span>
                <span
                  className={`inline-flex items-center gap-1 text-sm transition-colors duration-200 ${
                    active ? "text-saver" : "text-slate-500 group-hover:text-saver"
                  }`}
                >
                  {c.currency} → INR
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={onContinue}
        disabled={!value}
        className="focus-ring animate-fade-up mt-10 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-saver px-6 py-3 text-base font-semibold text-white shadow-glow transition-colors duration-200 hover:bg-saver-dim disabled:cursor-not-allowed disabled:opacity-40"
        style={{ animationDelay: "480ms" }}
      >
        Continue
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
