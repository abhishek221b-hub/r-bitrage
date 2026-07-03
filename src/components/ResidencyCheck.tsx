import { useState } from "react";
import { ChevronDown, MapPinned, ShieldAlert, ShieldCheck } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { type ServiceAnalysis } from "@/lib/calc";
import { residencyFlags } from "@/lib/tos";
import { BrandIcon } from "./BrandIcon";

interface ResidencyCheckProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
}

const LEVEL_STYLE = {
  strict: {
    chip: "bg-accent-rose/12 text-accent-rose border border-accent-rose/30",
    card: "border-accent-rose/25",
    label: "Strict residency",
  },
  moderate: {
    chip: "bg-accent-amber/15 text-accent-amber border border-accent-amber/30",
    card: "border-accent-amber/25",
    label: "Gray area",
  },
} as const;

/**
 * The counter-weight to arbitrage: surfaces services whose terms tie the
 * subscription to where you actually live, and flags the ones that are risky
 * to run on India billing from abroad.
 */
export function ResidencyCheck({ analyses, residence }: ResidencyCheckProps) {
  const [open, setOpen] = useState(false);
  const flags = residencyFlags(analyses, residence);
  if (residence === "IN" || flags.length === 0) return null;

  const home = COUNTRIES[residence].name;
  const strictCount = flags.filter((f) => f.enforcement === "strict").length;
  const activeCount = flags.filter((f) => f.active).length;

  return (
    <div className="animate-fade-up mt-4 overflow-hidden rounded-2xl border border-accent-rose/25 bg-gradient-to-br from-accent-rose/[0.05] to-accent-amber/[0.04]">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-rose/10">
            <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" />
          </span>
          <span>
            <span className="flex items-center gap-2 font-display text-base font-semibold text-surface-950">
              Hold these where you live
              <span className="rounded-full bg-accent-rose/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-rose">
                ToS check
              </span>
            </span>
            <span className="text-xs text-surface-500">
              {flags.length} service{flags.length > 1 ? "s" : ""} tie billing to your residence
              {strictCount > 0 && ` · ${strictCount} strict`}
              {activeCount > 0 && ` · ${activeCount} already at risk`}
            </span>
          </span>
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-surface-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="animate-fade-in border-t border-accent-rose/15 px-5 py-4">
          <p className="flex items-start gap-2 text-sm leading-relaxed text-surface-700">
            <MapPinned className="mt-0.5 h-4 w-4 shrink-0 text-accent-rose" aria-hidden="true" />
            <span>
              Arbitrage saves money, but some providers require your subscription to match where you
              actually live and enforce it. You're based in <strong>{home}</strong> — for the
              services below, the cheaper India price isn't worth a flagged or locked account.
            </span>
          </p>

          <div className="mt-4 space-y-3">
            {flags.map((f) => {
              const s = LEVEL_STYLE[f.enforcement as "strict" | "moderate"];
              return (
                <div key={f.analysis.service.id} className={`rounded-xl border bg-white/60 p-4 ${s.card}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <BrandIcon
                        slug={f.analysis.service.iconSlug}
                        monogram={f.analysis.service.monogram}
                        color={f.analysis.service.brandColor}
                        size={28}
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-surface-950">
                          {f.analysis.service.name}
                        </p>
                        <p className="text-xs text-surface-500">{f.title}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {f.active && (
                        <span className="rounded-md bg-accent-rose/15 px-2 py-0.5 text-[11px] font-semibold text-accent-rose">
                          on India billing
                        </span>
                      )}
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${s.chip}`}>
                        {s.label}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-surface-700">{f.why}</p>
                  <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-surface-600">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saver-dim" aria-hidden="true" />
                    {f.recommendation}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-surface-500">
            Rule of thumb: keep your subscription in the country you spend most of your time in. Move
            only the services with global terms or loose enforcement — not the ones above.
          </p>
        </div>
      )}
    </div>
  );
}
