import { ArrowRight, Globe2, IndianRupee, ShieldCheck, Sparkles } from "lucide-react";
import { COUNTRIES, RESIDENCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { SERVICES, PRICES_LAST_VERIFIED } from "@/data/services";
import { Flag } from "./Flag";

interface OnboardingProps {
  onSelect: (code: CountryCode) => void;
}

export function Onboarding({ onSelect }: OnboardingProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="mx-auto w-full max-w-3xl text-center">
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
          RupeeWise compares what you pay for Netflix, Spotify, AI tools, cloud
          storage and more against Indian pricing — and tells you which
          subscriptions are worth switching, and which are geo-blocked traps.
        </p>

        <div className="animate-fade-up mt-12" style={{ animationDelay: "180ms" }}>
          <p className="mb-4 flex items-center justify-center gap-2 text-sm font-medium uppercase tracking-widest text-slate-500">
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            Where are you based?
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {RESIDENCE_COUNTRIES.map((code, i) => {
              const c = COUNTRIES[code];
              return (
                <button
                  key={code}
                  onClick={() => onSelect(code)}
                  className="glass glass-hover focus-ring group animate-fade-up flex cursor-pointer flex-col items-center gap-3 px-4 py-6"
                  style={{ animationDelay: `${220 + i * 60}ms` }}
                >
                  <Flag code={code} className="h-8 w-12" />
                  <span className="font-display text-base font-semibold text-slate-900">
                    {c.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm text-slate-500 transition-colors duration-200 group-hover:text-saver">
                    {c.currency} → INR
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="animate-fade-up mx-auto mt-12 flex max-w-lg items-start gap-3 rounded-xl border border-slate-200 bg-white/70 p-4 text-left text-sm text-slate-600 shadow-card"
          style={{ animationDelay: "480ms" }}
        >
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-saver" aria-hidden="true" />
          <p>
            We flag geo-blocked services (like Netflix and Prime) where switching
            isn't worth it — and globally-priced ones (like Claude and Lovable)
            where you should simply stay local and compliant.
          </p>
        </div>
      </div>

      <footer className="absolute bottom-6 flex items-center gap-2 text-xs text-slate-400">
        <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
        RupeeWise — indicative list prices, always re-verify before switching.
      </footer>
    </div>
  );
}
