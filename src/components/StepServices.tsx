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
      (s) => q === "" || s.name.toLowerCase().includes(q)
    );
  }, [category, query]);

  const chip = (on: boolean) =>
    `focus-ring cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 ${
      on
        ? "border-gold/50 bg-gold/15 text-gold-dark"
        : "border-line bg-ivory text-taupe hover:border-gold/30 hover:text-ink"
    }`;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-10">
      <div className="animate-fade-up text-center">
        <p className="eyebrow">Step 2 — your services</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Which subscriptions do you keep?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-taupe">
          Choose everything you currently pay for. We've pre-selected a few common ones —
          add or remove to match your stack.
        </p>
      </div>

      {/* filters */}
      <div className="mt-9 flex flex-wrap items-center gap-2">
        <button onClick={() => setCategory("all")} aria-pressed={category === "all"} className={chip(category === "all")}>
          All ({SERVICES.length})
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={chip(category === c)}>
            {CATEGORY_META[c].label} ({SERVICES.filter((s) => s.category === c).length})
          </button>
        ))}
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe-light" aria-hidden="true" />
          <label htmlFor="service-search" className="sr-only">
            Search services
          </label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            className="focus-ring w-full rounded-xl border border-line bg-ivory py-2 pl-9 pr-3 text-sm text-ink shadow-card placeholder:text-taupe-light"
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
              className={`card card-hover focus-ring animate-fade-up flex cursor-pointer items-center gap-3 p-4 text-left ${
                on ? "border-gold ring-1 ring-gold/40" : ""
              }`}
              style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
            >
              <BrandIcon slug={s.iconSlug} monogram={s.monogram} color={s.brandColor} size={42} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-semibold text-ink">{s.name}</p>
                <p className="truncate text-xs text-taupe">
                  {CATEGORY_META[s.category].label}
                  {s.plans.length > 1 ? ` · ${s.plans.length} tiers` : ""}
                </p>
              </div>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                  on ? "border-gold bg-gold text-cream-100" : "border-line bg-ivory text-transparent"
                }`}
                aria-hidden="true"
              >
                <Check className="h-4 w-4" />
              </span>
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="col-span-full py-12 text-center text-taupe">No services match “{query}”.</p>
        )}
      </div>

      {/* sticky footer */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream-100/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
          <button onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <p className="text-sm text-taupe">
            <span className="font-display text-base font-semibold text-ink">{selected.length}</span> selected
          </p>
          <button onClick={onContinue} disabled={selected.length === 0} className="btn-primary">
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
