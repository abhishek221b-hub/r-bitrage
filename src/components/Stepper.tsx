import { Check, ClipboardCheck, CreditCard, Gem, ListChecks, MapPin, type LucideIcon } from "lucide-react";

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
}

export function Stepper({ current, maxReached, onJump }: StepperProps) {
  return (
    <header className="no-print z-40 mt-4 sm:sticky sm:top-4">
      <div className="glass flex items-center gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <a className="flex shrink-0 items-center gap-2.5" href="#">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-saver to-accent-cyan font-display text-lg font-semibold text-ink-950 shadow-glow">
            ₹
          </span>
          <span className="hidden font-display text-lg font-semibold leading-none text-white lg:block">
            RupeeWise
          </span>
        </a>

        <ol className="ml-auto flex items-center">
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
                      active ? "text-saver" : done ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                      active
                        ? "border-saver bg-saver text-ink-950 ring-2 ring-saver/30"
                        : done
                          ? "border-saver/60 bg-saver/20 text-saver-glow"
                          : "border-white/10 bg-white/[0.04] text-slate-500"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <span
                    className={`hidden text-[11px] font-semibold uppercase tracking-[0.2em] md:inline ${
                      active ? "text-white" : done ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {step.label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <span
                    className={`mx-1 h-px w-4 sm:w-8 ${i < current ? "bg-saver/50" : "bg-white/10"}`}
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
