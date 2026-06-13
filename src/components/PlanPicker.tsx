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
      <span className="inline-flex items-center gap-1.5 text-xs text-taupe">
        <span className="rounded-md border border-line bg-cream-300/60 px-2 py-0.5 font-medium text-taupe-dark">
          {only.label}
        </span>
        {only.blurb && <span className="text-taupe-light">{only.blurb}</span>}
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
                ? "border-gold/50 bg-gold/15 text-gold-dark"
                : "border-line bg-cream-100 text-taupe hover:border-gold/30 hover:text-ink"
            }`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
