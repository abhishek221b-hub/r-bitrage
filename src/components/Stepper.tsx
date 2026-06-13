import { Check, IndianRupee } from "lucide-react";

export const STEPS = ["Base country", "Your services", "Billing source", "Savings"] as const;

interface StepperProps {
  current: number;
  /** Highest step the user has unlocked (can navigate back to any ≤ this). */
  maxReached: number;
  onJump: (step: number) => void;
}

export function Stepper({ current, maxReached, onJump }: StepperProps) {
  return (
    <header className="z-40 mt-4 sm:sticky sm:top-4">
      <div className="glass flex items-center gap-3 px-4 py-3 sm:px-5">
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-saver-glow to-accent-cyan shadow-glow">
            <IndianRupee className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div className="hidden sm:block">
            <p className="font-display text-base font-bold leading-tight text-slate-900">RupeeWise</p>
            <p className="text-[11px] leading-tight text-slate-500">NRI subscription arbitrage</p>
          </div>
        </div>

        <ol className="ml-auto flex items-center gap-1 sm:gap-2">
          {STEPS.map((label, i) => {
            const done = i < current;
            const active = i === current;
            const reachable = i <= maxReached;
            return (
              <li key={label} className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => reachable && onJump(i)}
                  aria-current={active ? "step" : undefined}
                  className={`focus-ring flex items-center gap-2 rounded-full py-1 pl-1 pr-1 transition-colors duration-200 sm:pr-3 ${
                    reachable ? "cursor-pointer" : "cursor-not-allowed"
                  } ${active ? "bg-emerald-50" : "hover:bg-slate-100"}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200 ${
                      done
                        ? "bg-saver text-white"
                        : active
                          ? "bg-saver text-white"
                          : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                  </span>
                  <span
                    className={`hidden text-sm font-medium sm:inline ${
                      active ? "text-saver" : done ? "text-slate-700" : "text-slate-400"
                    }`}
                  >
                    {label}
                  </span>
                </button>
                {i < STEPS.length - 1 && (
                  <span
                    className={`h-px w-3 sm:w-6 ${i < current ? "bg-saver/50" : "bg-slate-200"}`}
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
