import { ArrowLeft, Gem, RotateCcw } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META, SERVICES } from "@/data/services";
import { resolvePlan } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";
import { CountryPicker } from "./CountryPicker";
import { PlanPicker } from "./PlanPicker";

interface StepSourcesProps {
  selected: string[];
  sources: Record<string, CountryCode>;
  plans: Record<string, string>;
  residence: CountryCode;
  onChangeSource: (id: string, code: CountryCode) => void;
  onChangePlan: (id: string, planId: string) => void;
  onResetAll: () => void;
  onBack: () => void;
  onAnalyze: () => void;
}

export function StepSources({
  selected,
  sources,
  plans,
  residence,
  onChangeSource,
  onChangePlan,
  onResetAll,
  onBack,
  onAnalyze,
}: StepSourcesProps) {
  const services = selected
    .map((id) => SERVICES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-10">
      <div className="animate-fade-up text-center">
        <p className="eyebrow">Step 3 — billing source</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Set your tier &amp; where you pay.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-taupe">
          Pick the plan tier you're on and the country you currently pay from. Everything
          defaults to {COUNTRIES[residence].name} — adjust anything you already pay from
          elsewhere (or from India).
        </p>
        <button onClick={onResetAll} className="btn-ghost mt-5 px-3 py-1.5 text-sm">
          <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Reset all to {COUNTRIES[residence].name}
        </button>
      </div>

      <ul className="mt-9 space-y-3">
        {services.map((s, i) => {
          const planId = plans[s.id] ?? resolvePlan(s, undefined).id;
          return (
            <li
              key={s.id}
              className="card animate-fade-up flex flex-col gap-3 p-4"
              style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
            >
              <div className="flex items-center gap-3">
                <BrandIcon slug={s.iconSlug} monogram={s.monogram} color={s.brandColor} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-semibold text-ink">{s.name}</p>
                  <p className="truncate text-xs text-taupe">{CATEGORY_META[s.category].label}</p>
                </div>
                <CountryPicker
                  value={sources[s.id] ?? residence}
                  onChange={(code) => onChangeSource(s.id, code)}
                  size="sm"
                />
              </div>
              {s.plans.length > 1 && (
                <div className="flex items-center gap-2 border-t border-line-soft pt-3">
                  <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-taupe-light">Tier</span>
                  <PlanPicker plans={s.plans} value={planId} onChange={(p) => onChangePlan(s.id, p)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* sticky footer */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream-100/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
          <button onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <button onClick={onAnalyze} className="btn-primary">
            <Gem className="h-4 w-4" aria-hidden="true" />
            Reveal my savings
          </button>
        </div>
      </div>
    </div>
  );
}
