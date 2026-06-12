import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Info, ListChecks } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { CATEGORY_META } from "@/data/services";
import { formatINR, formatMoney, VERDICT_META, type ServiceAnalysis, type Billing } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";
import { Flag } from "./Flag";

const TONE_CLASSES: Record<string, string> = {
  green: "border-saver/30 bg-saver/10 text-saver-glow",
  amber: "border-accent-amber/30 bg-accent-amber/10 text-accent-amber",
  slate: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  rose: "border-accent-rose/30 bg-accent-rose/10 text-accent-rose",
};

const HURDLE_LABEL: Record<string, string> = {
  none: "No hurdles",
  low: "Easy switch",
  medium: "Some hoops",
  high: "Heavy friction",
};

interface ServiceCardProps {
  analysis: ServiceAnalysis;
  residence: CountryCode;
  billing: Billing;
  used: boolean;
  onToggleUsed: () => void;
  index: number;
}

export function ServiceCard({ analysis, residence, billing, used, onToggleUsed, index }: ServiceCardProps) {
  const [open, setOpen] = useState(false);
  const { service } = analysis;
  const verdict = VERDICT_META[analysis.verdict];
  const period = billing === "monthly" ? "/mo" : "/yr";
  const positive = analysis.savingsINR > 0 && analysis.verdict === "switch";

  return (
    <article
      className={`glass glass-hover animate-fade-up relative flex flex-col overflow-hidden ${
        used ? "ring-1 ring-saver/25" : ""
      }`}
      style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}
    >
      <div className="flex items-start gap-3 p-5 pb-4">
        <BrandIcon slug={service.iconSlug} monogram={service.monogram} color={service.brandColor} size={44} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display truncate text-base font-semibold text-white">{service.name}</h3>
          <p className="truncate text-sm text-slate-500">
            {service.tier} · {CATEGORY_META[service.category].label}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[verdict.tone]}`}
        >
          {verdict.short}
        </span>
      </div>

      {/* price comparison */}
      <div className="mx-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-white/[0.06] bg-ink-900/60 p-3">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5">
            <Flag code={residence} className="h-3.5 w-5" />
            <span className="text-[11px] uppercase tracking-wide text-slate-500">{COUNTRIES[residence].code}</span>
          </div>
          <p className="truncate font-display text-lg font-semibold text-white">
            {analysis.localPrice != null ? formatMoney(analysis.localPrice, analysis.localCurrency) : "—"}
            <span className="text-xs font-normal text-slate-500">{period}{analysis.localEstimated ? "*" : ""}</span>
          </p>
          <p className="text-xs text-slate-500">{formatINR(analysis.localINR)}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-600" aria-hidden="true" />
        <div className="min-w-0 text-right">
          <div className="mb-1 flex items-center justify-end gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-slate-500">IN</span>
            <Flag code="IN" className="h-3.5 w-5" />
          </div>
          <p className="truncate font-display text-lg font-semibold text-white">
            {analysis.indiaPrice != null ? formatMoney(analysis.indiaPrice, analysis.indiaCurrency) : "—"}
            <span className="text-xs font-normal text-slate-500">{period}{analysis.indiaEstimated ? "*" : ""}</span>
          </p>
          <p className={`text-xs font-medium ${positive ? "text-saver" : "text-slate-500"}`}>
            {analysis.savingsINR > 0
              ? `save ${formatINR(analysis.savingsINR)} (${Math.round(analysis.savingsPct)}%)`
              : analysis.savingsINR < -1
                ? `${formatINR(Math.abs(analysis.savingsINR))} costlier`
                : "same price"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 p-5 pt-4">
        <button
          onClick={onToggleUsed}
          aria-pressed={used}
          className={`focus-ring inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
            used
              ? "border-saver/40 bg-saver/15 text-saver-glow hover:bg-saver/20"
              : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-slate-200"
          }`}
        >
          {used ? <Check className="h-4 w-4" aria-hidden="true" /> : <ListChecks className="h-4 w-4" aria-hidden="true" />}
          {used ? "In my stack" : "I use this"}
        </button>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-slate-400 transition-colors duration-200 hover:text-white"
        >
          {HURDLE_LABEL[service.hurdle]}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-white/[0.06] bg-ink-900/40 p-5 text-sm leading-relaxed text-slate-400">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
            <span>{service.hurdleNotes}</span>
          </p>
          {service.howTo && (
            <ol className="mt-3 space-y-1.5 border-l border-white/10 pl-4">
              {service.howTo.map((step, i) => (
                <li key={i} className="text-slate-400">
                  <span className="mr-1.5 font-display text-xs font-semibold text-saver">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          )}
          {service.note && <p className="mt-3 text-xs text-slate-500">{service.note}</p>}
        </div>
      )}
    </article>
  );
}
