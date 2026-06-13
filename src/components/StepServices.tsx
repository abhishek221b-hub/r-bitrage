import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Search } from "lucide-react";
import { CATEGORY_META, SERVICES, type Category } from "@/data/services";
import { BrandIcon } from "./BrandIcon";

const CATEGORIES: Category[] = ["music", "video", "ai", "cloud", "tools", "professional"];

interface StepServicesProps {
  selected: string[];
  onToggle: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function StepServices({ selected, onToggle, onBack, onContinue }: StepServicesProps) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES.filter((s) => category === "all" || s.category === category).filter(
      (s) => q === "" || s.name.toLowerCase().includes(q) || s.tier.toLowerCase().includes(q)
    );
  }, [category, query]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
      <div className="animate-fade-up text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-slate-500">
          Step 2 — your services
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          Which subscriptions do you pay for?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          Pick everything you currently subscribe to. We've pre-selected some common ones —
          add or remove to match your stack.
        </p>
      </div>

      {/* filters */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`focus-ring cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
            category === "all"
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
          }`}
        >
          All ({SERVICES.length})
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`focus-ring cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
              category === c
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
            }`}
          >
            {CATEGORY_META[c].label} ({SERVICES.filter((s) => s.category === c).length})
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            className="focus-ring w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-card placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* selectable grid */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((s, i) => {
          const on = selectedSet.has(s.id);
          return (
            <button
              key={s.id}
              onClick={() => onToggle(s.id)}
              aria-pressed={on}
              className={`glass glass-hover focus-ring animate-fade-up flex cursor-pointer items-center gap-3 p-4 text-left ${
                on ? "border-saver ring-1 ring-saver/30" : ""
              }`}
              style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
            >
              <BrandIcon slug={s.iconSlug} monogram={s.monogram} color={s.brandColor} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-semibold text-slate-900">{s.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {s.tier} · {CATEGORY_META[s.category].label}
                </p>
              </div>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                  on ? "border-saver bg-saver text-white" : "border-slate-300 bg-white text-transparent"
                }`}
                aria-hidden="true"
              >
                <Check className="h-4 w-4" />
              </span>
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="col-span-full py-12 text-center text-slate-500">No services match “{query}”.</p>
        )}
      </div>

      {/* sticky footer */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={onBack}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors duration-200 hover:border-slate-300 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{selected.length}</span> selected
          </p>
          <button
            onClick={onContinue}
            disabled={selected.length === 0}
            className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-xl bg-saver px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors duration-200 hover:bg-saver-dim disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
