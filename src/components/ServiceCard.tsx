import { useState } from "react";
import { ArrowRight, ChevronDown, Info } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META } from "@/data/services";
import { formatINR, formatMoney, VERDICT_META, type ServiceAnalysis, type Billing } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";
import { CountryPicker } from "./CountryPicker";
import { Flag } from "./Flag";
import { PlanPicker } from "./PlanPicker";

const TONE_CLASSES: Record<string, string> = {
  sage: "border-sage/30 bg-sage/10 text-sage",
  gold: "border-gold/40 bg-gold/12 text-gold-dark",
  amber: "border-amber-300/50 bg-amber-50 text-amber-700",
  taupe: "border-line bg-cream-300/60 text-taupe-dark",
  clay: "border-clay/30 bg-clay/10 text-clay",
};

const HURDLE_LABEL: Record<string, string> = {
  none: "No hurdles",
  low: "Easy switch",
  medium: "Some hoops",
  high: "Heavy friction",
};

interface ServiceCardProps {
  analysis: ServiceAnalysis;
  billing: Billing;
  onChangeSource: (code: CountryCode) => void;
  onChangePlan: (planId: string) => void;
  index: number;
}

export function ServiceCard({ analysis, billing, onChangeSource, onChangePlan, index }: ServiceCardProps) {
  const [open, setOpen] = useState(false);
  const { service, fromCountry, plan } = analysis;
  const verdict = VERDICT_META[analysis.verdict];
  const period = billing === "monthly" ? "/mo" : "/yr";
  const positive = analysis.savingsINR > 0 && analysis.verdict === "switch";

  return (
    <article
      className="card card-hover animate-fade-up relative flex flex-col overflow-hidden"
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
    >
      <div className="flex items-start gap-3 p-5 pb-4">
        <BrandIcon slug={service.iconSlug} monogram={service.monogram} color={service.brandColor} size={46} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold leading-tight text-ink">{service.name}</h3>
          <p className="truncate text-xs text-taupe">{CATEGORY_META[service.category].label}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[verdict.tone]}`}>
          {verdict.short}
        </span>
      </div>

      {/* tier picker */}
      <div className="mb-3 px-5">
        <PlanPicker plans={service.plans} value={plan.id} onChange={onChangePlan} />
      </div>

      {/* price comparison */}
      <div className="mx-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-line bg-cream-300/40 p-3">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5">
            <Flag code={fromCountry} className="h-3.5 w-5" />
            <span className="text-[11px] uppercase tracking-wide text-taupe">{COUNTRIES[fromCountry].code}</span>
          </div>
          <p className="truncate font-display text-lg font-semibold text-ink">
            {analysis.localPrice != null ? formatMoney(analysis.localPrice, analysis.localCurrency) : "—"}
            <span className="text-xs font-normal text-taupe-light">{period}{analysis.localEstimated ? "*" : ""}</span>
          </p>
          <p className="text-xs text-taupe-light">{analysis.localPrice != null ? formatINR(analysis.localINR) : ""}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-taupe-light" aria-hidden="true" />
        <div className="min-w-0 text-right">
          <div className="mb-1 flex items-center justify-end gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-taupe">IN</span>
            <Flag code="IN" className="h-3.5 w-5" />
          </div>
          <p className="truncate font-display text-lg font-semibold text-ink">
            {analysis.indiaPrice != null ? formatMoney(analysis.indiaPrice, analysis.indiaCurrency) : "—"}
            <span className="text-xs font-normal text-taupe-light">{period}{analysis.indiaEstimated ? "*" : ""}</span>
          </p>
          <p className={`text-xs font-medium ${positive ? "text-sage" : "text-taupe-light"}`}>
            {analysis.savingsINR > 0
              ? `save ${formatINR(analysis.savingsINR)} (${Math.round(analysis.savingsPct)}%)`
              : analysis.savingsINR < -1
                ? `${formatINR(Math.abs(analysis.savingsINR))} costlier`
                : "same price"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 p-5 pt-4">
        <CountryPicker value={fromCountry} onChange={onChangeSource} size="sm" />
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-taupe transition-colors duration-200 hover:text-ink"
        >
          {HURDLE_LABEL[service.hurdle]}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-line bg-cream-300/40 p-5 text-sm leading-relaxed text-taupe-dark">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <span>{service.hurdleNotes}</span>
          </p>
          {service.howTo && (
            <ol className="mt-3 space-y-1.5 border-l border-line pl-4">
              {service.howTo.map((step, i) => (
                <li key={i}>
                  <span className="mr-1.5 font-display text-xs font-semibold text-gold">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          )}
          {service.note && <p className="mt-3 text-xs text-taupe-light">{service.note}</p>}
        </div>
      )}
    </article>
  );
}
