import { ArrowLeft, Sparkles } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META, SERVICES } from "@/data/services";
import { BrandIcon } from "./BrandIcon";
import { CountryPicker } from "./CountryPicker";

interface StepSourcesProps {
  selected: string[];
  sources: Record<string, CountryCode>;
  residence: CountryCode;
  onChange: (id: string, code: CountryCode) => void;
  onResetAll: () => void;
  onBack: () => void;
  onAnalyze: () => void;
}

export function StepSources({
  selected,
  sources,
  residence,
  onChange,
  onResetAll,
  onBack,
  onAnalyze,
}: StepSourcesProps) {
  const services = selected
    .map((id) => SERVICES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-8">
      <div className="animate-fade-up text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-slate-500">
          Step 3 — billing source
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          Where do you pay for each one today?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          We've defaulted every service to {COUNTRIES[residence].name}. Adjust any that you
          already pay for from a different country (or from India).
        </p>
        <button
          onClick={onResetAll}
          className="focus-ring mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:text-slate-900"
        >
          <Sparkles className="h-3.5 w-3.5 text-saver" aria-hidden="true" />
          Reset all to {COUNTRIES[residence].name}
        </button>
      </div>

      <ul className="mt-8 space-y-3">
        {services.map((s, i) => (
          <li
            key={s.id}
            className="glass animate-fade-up flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <BrandIcon slug={s.iconSlug} monogram={s.monogram} color={s.brandColor} size={40} />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-slate-900">{s.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {s.tier} · {CATEGORY_META[s.category].label}
                </p>
              </div>
            </div>
            <CountryPicker
              value={sources[s.id] ?? residence}
              onChange={(code) => onChange(s.id, code)}
              size="sm"
            />
          </li>
        ))}
      </ul>

      {/* sticky footer */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={onBack}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <button
            onClick={onAnalyze}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl bg-saver px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors duration-200 hover:bg-saver-dim"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Analyze my savings
          </button>
        </div>
      </div>
    </div>
  );
}
