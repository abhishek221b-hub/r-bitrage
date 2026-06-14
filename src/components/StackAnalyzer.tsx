import { useMemo } from "react";
import { Check, Lightbulb, Layers, Wand2 } from "lucide-react";
import { type CountryCode } from "@/data/countries";
import { inrToLocal, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { summarizeStack } from "@/lib/summary";
import { BrandIcon } from "./BrandIcon";

interface StackAnalyzerProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
}

export function StackAnalyzer({ analyses, residence, billing }: StackAnalyzerProps) {
  const period = billing === "monthly" ? "mo" : "yr";
  const { headline, overlaps, tips, redundantINR } = useMemo(
    () => summarizeStack(analyses, residence, billing),
    [analyses, residence, billing]
  );

  return (
    <section className="glass animate-fade-up mt-6 overflow-hidden p-6 sm:p-7" aria-label="Stack analyzer">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Stack analysis</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-surface-950 sm:text-3xl">
            Are you paying twice?
          </h3>
          <p className="mt-1 max-w-xl text-sm text-surface-600">{headline}</p>
        </div>
        {redundantINR > 0 && (
          <div className="rounded-xl border border-accent-amber/30 bg-accent-amber/10 px-4 py-2 text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-accent-amber">Possible waste</p>
            <p className="font-display text-xl font-bold text-surface-950">
              {inrToLocal(redundantINR, residence)}
              <span className="text-sm font-normal text-surface-500">/{period}</span>
            </p>
          </div>
        )}
      </div>

      {/* overlap groups */}
      {overlaps.length > 0 && (
        <div className="mt-5 space-y-3">
          {overlaps.map(({ group, reason }) => (
            <div key={group.key} className="rounded-xl border border-surface-200 bg-white/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-surface-950">
                  <Layers className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                  {group.label}
                  <span className="rounded-md bg-surface-100 px-1.5 py-0.5 text-xs font-medium text-surface-500">
                    ×{group.items.length}
                  </span>
                </span>
                <span className="rounded-md bg-saver/10 px-2 py-0.5 text-sm font-semibold text-saver-dim">
                  save {inrToLocal(group.redundantINR, residence)}/{period}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {group.items.map((a) => {
                  const keep = a.service.id === group.recommended.service.id;
                  return (
                    <span
                      key={a.service.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm ${
                        keep
                          ? "border-saver/40 bg-saver/10 font-semibold text-surface-950"
                          : "border-surface-200 bg-surface-50 text-surface-500"
                      }`}
                    >
                      <BrandIcon slug={a.service.iconSlug} monogram={a.service.monogram} color={a.service.brandColor} size={22} />
                      {a.service.name}
                      {keep ? (
                        <span className="inline-flex items-center gap-0.5 text-xs text-saver-dim">
                          <Check className="h-3 w-3" aria-hidden="true" /> keep
                        </span>
                      ) : (
                        <span className="text-xs text-surface-400 line-through">drop</span>
                      )}
                    </span>
                  );
                })}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-surface-600">{reason}</p>
            </div>
          ))}
        </div>
      )}

      {overlaps.length === 0 && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-surface-200 bg-white/50 p-4 text-sm text-surface-600">
          <Check className="h-4 w-4 shrink-0 text-saver-dim" aria-hidden="true" />
          No obvious duplicates — each service covers a different job.
        </div>
      )}

      {/* value tips */}
      {tips.length > 0 && (
        <div className="mt-5 rounded-xl border border-accent-violet/20 bg-accent-violet/[0.06] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-violet">
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" /> Value tips
          </p>
          <ul className="mt-2.5 space-y-2">
            {tips.map((t, i) => (
              <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-surface-700">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
