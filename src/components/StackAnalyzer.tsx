import { useMemo } from "react";
import { AlertTriangle, Check, Info, Lightbulb, Layers, PackagePlus, Wand2, Zap } from "lucide-react";
import { type CountryCode } from "@/data/countries";
import { inrToLocal, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { SERVICES } from "@/data/services";
import { type OverlapVerdict } from "@/lib/overlap";
import { summarizeStack } from "@/lib/summary";
import { BrandIcon } from "./BrandIcon";

interface StackAnalyzerProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  aiFrame?: string | null;
  aiFrameLoading?: boolean;
}

const VERDICT_STYLE: Record<
  OverlapVerdict,
  { badge: string; icon: React.ReactNode; label: string; cardBorder: string }
> = {
  redundant: {
    badge: "bg-accent-amber/15 text-accent-amber border border-accent-amber/30",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    label: "Redundant",
    cardBorder: "border-accent-amber/25",
  },
  bundled: {
    badge: "bg-accent-violet/12 text-accent-violet border border-accent-violet/30",
    icon: <Layers className="h-3.5 w-3.5" />,
    label: "Already included",
    cardBorder: "border-accent-violet/25",
  },
  partial: {
    badge: "bg-surface-200 text-surface-600 border border-surface-300",
    icon: <Info className="h-3.5 w-3.5" />,
    label: "Partial overlap",
    cardBorder: "border-surface-200",
  },
  complementary: {
    badge: "bg-saver/10 text-saver-dim border border-saver/25",
    icon: <Zap className="h-3.5 w-3.5" />,
    label: "Complementary",
    cardBorder: "border-saver/20",
  },
};

export function StackAnalyzer({ analyses, residence, billing, aiFrame, aiFrameLoading }: StackAnalyzerProps) {
  const period = billing === "monthly" ? "mo" : "yr";
  const { headline, overlaps, bundles, tips, redundantINR } = useMemo(
    () => summarizeStack(analyses, residence, billing),
    [analyses, residence, billing]
  );

  return (
    <section aria-label="Stack analyzer">
      {/* AI framing paragraph */}
      {(aiFrameLoading || aiFrame) && (
        <div className="mb-4 rounded-xl border border-accent-violet/20 bg-gradient-to-r from-accent-violet/[0.06] to-accent-cyan/[0.04] px-4 py-3">
          {aiFrameLoading && !aiFrame && (
            <div className="flex items-center gap-2 text-sm text-surface-500">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent-violet" />
              Analysing your stack…
            </div>
          )}
          {aiFrame && (
            <p className="text-sm leading-relaxed text-surface-700">{aiFrame}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-xl text-sm text-surface-600">{headline}</p>
        {redundantINR > 0 && (
          <div className="rounded-xl border border-accent-amber/30 bg-accent-amber/10 px-4 py-2 text-right shrink-0">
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
          {overlaps.map(({ group, title, reason, caveat, verdict }) => {
            const style = VERDICT_STYLE[verdict];
            return (
              <div
                key={group.key}
                className={`rounded-xl border bg-white/50 p-4 ${style.cardBorder}`}
              >
                {/* header row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-display text-sm font-semibold text-surface-950">{title}</span>
                    <span
                      className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      {style.icon}
                      {style.label}
                    </span>
                  </div>
                  {verdict !== "complementary" && group.redundantINR > 0 && (
                    <span className="rounded-md bg-saver/10 px-2 py-0.5 text-sm font-semibold text-saver-dim">
                      save {inrToLocal(group.redundantINR, residence)}/{period}
                    </span>
                  )}
                </div>

                {/* service chips */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {group.items.map((a) => {
                    const keep = a.service.id === group.recommended.service.id;
                    const isComp = verdict === "complementary";
                    return (
                      <span
                        key={a.service.id}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm ${
                          isComp
                            ? "border-surface-200 bg-surface-50 text-surface-700"
                            : keep
                            ? "border-saver/40 bg-saver/10 font-semibold text-surface-950"
                            : "border-surface-200 bg-surface-50 text-surface-400"
                        }`}
                      >
                        <BrandIcon
                          slug={a.service.iconSlug}
                          monogram={a.service.monogram}
                          color={a.service.brandColor}
                          size={20}
                        />
                        <span className={!isComp && !keep ? "line-through" : ""}>{a.service.name}</span>
                        {!isComp && keep && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-saver-dim">
                            <Check className="h-3 w-3" /> keep
                          </span>
                        )}
                        {!isComp && !keep && (
                          <span className="text-xs text-surface-400">drop</span>
                        )}
                      </span>
                    );
                  })}
                </div>

                {/* reason */}
                <p className="mt-3 text-sm leading-relaxed text-surface-700">{reason}</p>

                {/* caveat */}
                {caveat && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-surface-200 bg-surface-50/60 px-3 py-2.5">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-surface-400" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-surface-600">{caveat}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {overlaps.length === 0 && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-surface-200 bg-white/50 p-4 text-sm text-surface-600">
          <Check className="h-4 w-4 shrink-0 text-saver-dim" aria-hidden="true" />
          No overlaps detected — each service covers a different job.
        </div>
      )}

      {/* bundle opportunities */}
      {bundles.length > 0 && (
        <div className="mt-5">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-saver-dim">
            <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" /> Bundle & save
          </p>
          <div className="mt-2.5 space-y-3">
            {bundles.map((b) => {
              const bundleSvc = b.bundleServiceId ? SERVICES.find((s) => s.id === b.bundleServiceId) : null;
              const matchedSvcs = b.matchedIds
                .map((id) => analyses.find((a) => a.service.id === id))
                .filter(Boolean);
              return (
                <div
                  key={b.id}
                  className="rounded-xl border border-saver/25 bg-saver/[0.06] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {bundleSvc && (
                        <BrandIcon
                          slug={bundleSvc.iconSlug}
                          monogram={bundleSvc.monogram}
                          color={bundleSvc.brandColor}
                          size={28}
                        />
                      )}
                      <div>
                        <p className="font-display text-sm font-semibold text-surface-950">{b.title}</p>
                        <p className="text-xs text-surface-500">{b.what}</p>
                      </div>
                    </div>
                    {b.savingsINR > 0 && (
                      <span className="rounded-md bg-saver/15 px-2.5 py-1 text-sm font-semibold text-saver-dim shrink-0">
                        save {inrToLocal(b.savingsINR, residence)}/{period}
                      </span>
                    )}
                  </div>

                  {/* matched service chips */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchedSvcs.map((a) => (
                      <span
                        key={a!.service.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-surface-200 bg-white/70 px-2.5 py-1 text-xs text-surface-700"
                      >
                        <BrandIcon
                          slug={a!.service.iconSlug}
                          monogram={a!.service.monogram}
                          color={a!.service.brandColor}
                          size={16}
                        />
                        {a!.service.name}
                      </span>
                    ))}
                    {bundleSvc && !b.matchedIds.includes(bundleSvc.id) && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-saver/40 bg-saver/10 px-2.5 py-1 text-xs font-medium text-saver-dim">
                        <BrandIcon
                          slug={bundleSvc.iconSlug}
                          monogram={bundleSvc.monogram}
                          color={bundleSvc.brandColor}
                          size={16}
                        />
                        {bundleSvc.name} ← switch to this
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-surface-600">{b.priceNote}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* value tips */}
      {tips.length > 0 && (
        <div className="mt-5 rounded-xl border border-accent-violet/20 bg-accent-violet/[0.06] p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-violet">
            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" /> Value tips
          </p>
          <ul className="mt-2.5 space-y-2.5">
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
