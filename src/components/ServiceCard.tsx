import { useState } from "react";
import { AlertTriangle, ArrowRight, ChevronDown, Info, ShieldAlert } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META } from "@/data/services";
import { formatINR, formatMoney, VERDICT_META, type ServiceAnalysis, type Billing } from "@/lib/calc";
import { residencyRisk } from "@/lib/tos";
import { BrandIcon } from "./BrandIcon";
import { CountryPicker } from "./CountryPicker";
import { Flag } from "./Flag";
import { PlanPicker } from "./PlanPicker";

const TONE_CLASSES: Record<string, string> = {
  sage: "border-saver/30 bg-saver/10 text-saver-dim",
  gold: "border-accent-amber/40 bg-accent-amber/10 text-accent-amber",
  amber: "border-accent-amber/40 bg-accent-amber/10 text-accent-amber",
  taupe: "border-surface-200 bg-surface-100 text-surface-600",
  clay: "border-accent-rose/30 bg-accent-rose/10 text-accent-rose",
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
  residence: CountryCode;
  onChangeSource: (code: CountryCode) => void;
  onChangePlan: (planId: string) => void;
  index: number;
}

export function ServiceCard({ analysis, billing, residence, onChangeSource, onChangePlan, index }: ServiceCardProps) {
  const [open, setOpen] = useState(false);
  const { service, fromCountry, plan } = analysis;
  const risk = residencyRisk(service, residence, fromCountry === "IN");
  const verdict = VERDICT_META[analysis.verdict];
  const period = billing === "monthly" ? "/mo" : "/yr";
  const positive = analysis.savingsINR > 0 && analysis.verdict === "switch";
  const notSoldHere = analysis.localPrice == null;
  const savingsLocal = analysis.savingsINR / COUNTRIES[fromCountry].fxToINR;

  return (
    <article
      className="glass glass-hover animate-fade-up relative flex flex-col overflow-hidden"
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
    >
      <div className="flex items-start gap-3 p-5 pb-4">
        <BrandIcon slug={service.iconSlug} monogram={service.monogram} color={service.brandColor} size={46} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold leading-tight text-surface-950">{service.name}</h3>
          <p className="truncate text-xs text-surface-500">{CATEGORY_META[service.category].label}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[verdict.tone]}`}>
          {verdict.short}
        </span>
      </div>

      {/* tier picker — fixed height row so switching tiers doesn't shift the card */}
      <div className="mb-3 flex min-h-[28px] flex-nowrap items-center gap-2 overflow-x-auto px-5">
        <PlanPicker plans={service.plans} value={plan.id} onChange={onChangePlan} />
        {plan.indiaOnly && (
          <span className="shrink-0 rounded-md border border-accent-amber/40 bg-accent-amber/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-amber">
            India-only
          </span>
        )}
      </div>

      {/* price comparison */}
      <div className="mx-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-surface-200 bg-surface-100/70 p-3">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5">
            <Flag code={fromCountry} className="h-3.5 w-5" />
            <span className="text-[11px] uppercase tracking-wide text-surface-500">{COUNTRIES[fromCountry].code}</span>
          </div>
          <p className="truncate font-display text-lg font-semibold text-surface-950">
            {!notSoldHere ? formatMoney(analysis.localPrice!, analysis.localCurrency) : "—"}
            <span className="text-xs font-normal text-surface-500">{period}{analysis.localEstimated ? "*" : ""}</span>
          </p>
          <p className="text-xs text-surface-500">{!notSoldHere ? formatINR(analysis.localINR) : "not sold here"}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-surface-400" aria-hidden="true" />
        <div className="min-w-0 text-right">
          <div className="mb-1 flex items-center justify-end gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-surface-500">IN</span>
            <Flag code="IN" className="h-3.5 w-5" />
          </div>
          <p className="truncate font-display text-lg font-semibold text-surface-950">
            {analysis.indiaPrice != null ? formatMoney(analysis.indiaPrice, analysis.indiaCurrency) : "—"}
            <span className="text-xs font-normal text-surface-500">{period}{analysis.indiaEstimated ? "*" : ""}</span>
          </p>
          <p className={`text-xs font-medium ${positive ? "text-saver-dim" : "text-surface-500"}`}>
            {analysis.indiaPrice == null
              ? "not sold in India"
              : notSoldHere
              ? "India-only option"
              : analysis.savingsINR > 0
                ? `save ${formatMoney(savingsLocal, analysis.localCurrency)} (${Math.round(analysis.savingsPct)}%)`
                : analysis.savingsINR < -1
                  ? `${formatMoney(Math.abs(savingsLocal), analysis.localCurrency)} costlier`
                  : "same price"}
          </p>
        </div>
      </div>

      <div className="mx-5 mt-2 min-h-[1rem]">
        {plan.limitation && (
          <p className="flex items-start gap-1.5 text-xs leading-snug text-accent-amber">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {plan.limitation}
          </p>
        )}
      </div>

      {/* residency / ToS exposure */}
      {risk && (
        <div
          className={`mx-5 mt-2 flex items-start gap-1.5 rounded-lg border px-2.5 py-2 text-xs leading-snug ${
            risk.active
              ? "border-accent-rose/30 bg-accent-rose/[0.07] text-accent-rose"
              : "border-accent-amber/30 bg-accent-amber/[0.07] text-accent-amber"
          }`}
        >
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {risk.active
              ? `Modelled on India billing — risky while you live in ${COUNTRIES[residence].name}. ${risk.title}.`
              : `${risk.title} — ${service.name} ties billing to where you live. Best kept on ${COUNTRIES[residence].name} billing.`}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 p-5 pt-4">
        <CountryPicker value={fromCountry} onChange={onChangeSource} size="sm" />
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-surface-500 transition-colors duration-200 hover:text-surface-900"
        >
          {HURDLE_LABEL[service.hurdle]}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-surface-200 bg-surface-100/70 p-5 text-sm leading-relaxed text-surface-600">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
            <span>{service.hurdleNotes}</span>
          </p>
          {service.howTo && (
            <ol className="mt-3 space-y-1.5 border-l border-surface-200 pl-4">
              {service.howTo.map((step, i) => (
                <li key={i}>
                  <span className="mr-1.5 font-display text-xs font-semibold text-saver-dim">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          )}
          {service.note && <p className="mt-3 text-xs text-surface-500">{service.note}</p>}
        </div>
      )}
    </article>
  );
}
