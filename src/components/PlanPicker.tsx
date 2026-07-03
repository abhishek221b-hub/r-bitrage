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
      <span className="inline-flex items-center gap-1.5 text-xs text-surface-600">
        <span className="rounded-md border border-surface-200 bg-surface-100 px-2 py-0.5 font-medium text-surface-700">
          {only.label}
        </span>
        {only.blurb && <span className="text-surface-500">{only.blurb}</span>}
      </span>
    );
  }
  return (
    <div className="flex flex-nowrap items-center gap-1 overflow-x-auto" role="group" aria-label="Plan tier">
      {plans.map((p) => {
        const active = p.id === value;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            aria-pressed={active}
            title={p.blurb}
            className={`focus-ring cursor-pointer px-2 py-0.5 text-xs transition-colors duration-200 ${
              active
                ? "liquid-glass rounded-md text-saver font-medium"
                : "rounded-md border border-surface-200 bg-surface-100 text-surface-500 hover:border-surface-300 hover:text-surface-800 font-medium"
            }`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
