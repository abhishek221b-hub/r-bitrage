import { Check, ClipboardCheck, CreditCard, Gem, ListChecks, MapPin, RotateCcw, type LucideIcon } from "lucide-react";

interface StepDef {
  label: string;
  icon: LucideIcon;
}

export const STEPS: StepDef[] = [
  { label: "Profile", icon: MapPin },
  { label: "Services", icon: ListChecks },
  { label: "Billing", icon: CreditCard },
  { label: "Savings", icon: Gem },
  { label: "Plan", icon: ClipboardCheck },
];

interface StepperProps {
  current: number;
  maxReached: number;
  onJump: (step: number) => void;
  onReset: () => void;
}

export function Stepper({ current, maxReached, onJump, onReset }: StepperProps) {
  return (
    <header className="no-print z-40 mt-4 sm:sticky sm:top-4">
      <div className="glass flex items-center gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <a className="flex shrink-0 items-center" href="#">
          <span
            className="font-display text-xl font-bold bg-gradient-to-r from-[#6ee7b7] via-[#10b981] to-[#34d399] bg-clip-text text-transparent"
            style={{ textShadow: "0 0 8px rgba(52,211,153,0.2)" }}
          >
            ₹-bitrage
          </span>
        </a>

        {current > 0 && (
          <button
            type="button"
            onClick={onReset}
            title="Start over"
            className="focus-ring ml-auto flex shrink-0 items-center gap-1.5 rounded-full border border-surface-200 bg-white/60 px-3 py-1.5 text-xs font-medium text-surface-500 transition-colors hover:border-surface-300 hover:text-surface-800"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        )}

        <ol className={`flex items-center ${current > 0 ? "" : "ml-auto"}`}>
          {STEPS.map((step, i) => {
            const done = i < current;
            const active = i === current;
            const reachable = i <= maxReached;
            const Icon = step.icon;
            return (
              <li key={step.label} className="flex items-center">
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => reachable && onJump(i)}
                  aria-current={active ? "step" : undefined}
                  className={`focus-ring group flex items-center gap-2 rounded-full py-1 pl-1 pr-1 transition-opacity duration-200 sm:pr-2 ${
                    reachable ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                  }`}
                >
                  <span
                    className={`hidden font-display text-sm tabular-nums sm:block ${
                      active ? "text-saver" : done ? "text-surface-500" : "text-surface-400"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                      active
                        ? "liquid-glass text-saver ring-2 ring-saver/40"
                        : done
                          ? "border-saver/50 bg-saver/15 text-saver"
                          : "border-surface-300 bg-surface-100 text-surface-400"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span
                    className={`hidden text-[11px] font-semibold uppercase tracking-[0.2em] md:inline ${
                      active ? "text-surface-950" : done ? "text-surface-600" : "text-surface-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <span
                    className={`mx-1 h-px w-4 sm:w-8 ${i < current ? "bg-saver/50" : "bg-surface-300"}`}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </header>
  );
}
