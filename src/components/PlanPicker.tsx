import type { Plan } from "@/data/services";

interface PlanPickerProps {
  plans: Plan[];
  value: string;
  onChange: (planId: string) => void;
}

/** Compact tier / sub-class selector. Renders as pills, or a single static label. */
export function PlanPicker({ plans, value, onChange }: PlanPickerProps) {
  if (plans.length <= 1) {
    const only = plans[0];
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-medium text-slate-300">
          {only.label}
        </span>
        {only.blurb && <span className="text-slate-500">{only.blurb}</span>}
      </span>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Plan tier">
      {plans.map((p) => {
        const active = p.id === value;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            aria-pressed={active}
            title={p.blurb}
            className={`focus-ring cursor-pointer rounded-md border px-2 py-0.5 text-xs font-medium transition-colors duration-200 ${
              active
                ? "border-saver/50 bg-saver/15 text-saver-glow"
                : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/20 hover:text-slate-200"
            }`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
