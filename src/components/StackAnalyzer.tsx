import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Check, KeyRound, Layers, Loader2, Sparkles, X } from "lucide-react";
import { type CountryCode } from "@/data/countries";
import { inrToLocal, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { findOverlaps, totalRedundantINR } from "@/lib/overlap";
import { analyzeStack, clearApiKey, hasApiKey, setApiKey, type ClaudeAnalysis } from "@/lib/claude";
import { BrandIcon } from "./BrandIcon";

interface StackAnalyzerProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
}

export function StackAnalyzer({ analyses, residence, billing }: StackAnalyzerProps) {
  const period = billing === "monthly" ? "mo" : "yr";
  const groups = useMemo(() => findOverlaps(analyses), [analyses]);
  const redundantTotal = totalRedundantINR(groups);

  const [keyPresent, setKeyPresent] = useState(hasApiKey());
  const [keyInput, setKeyInput] = useState("");
  const [result, setResult] = useState<ClaudeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveKey = () => {
    if (!keyInput.trim()) return;
    setApiKey(keyInput);
    setKeyInput("");
    setKeyPresent(true);
  };

  const forgetKey = () => {
    clearApiKey();
    setKeyPresent(false);
    setResult(null);
  };

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await analyzeStack(analyses, residence, billing));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="glass animate-fade-up mt-6 overflow-hidden p-6 sm:p-7" aria-label="AI stack analyzer">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">AI stack analyzer</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-surface-950 sm:text-3xl">
            Are you paying twice?
          </h3>
          <p className="mt-1 max-w-xl text-sm text-surface-600">
            We scan your stack for services that do the same job, then recommend which to keep for the
            best value.
          </p>
        </div>
        {redundantTotal > 0 && (
          <div className="rounded-xl border border-accent-amber/30 bg-accent-amber/10 px-4 py-2 text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-accent-amber">Possible waste</p>
            <p className="font-display text-xl font-bold text-surface-950">
              {inrToLocal(redundantTotal, residence)}
              <span className="text-sm font-normal text-surface-500">/{period}</span>
            </p>
          </div>
        )}
      </div>

      {/* heuristic overlap groups */}
      {groups.length === 0 ? (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-surface-200 bg-white/50 p-4 text-sm text-surface-600">
          <Check className="h-4 w-4 shrink-0 text-saver-dim" aria-hidden="true" />
          No obvious duplicates in your stack — each service covers a different job.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {groups.map((g) => (
            <div key={g.key} className="rounded-xl border border-surface-200 bg-white/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-surface-950">
                  <Layers className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                  {g.label}
                  <span className="rounded-md bg-surface-100 px-1.5 py-0.5 text-xs font-medium text-surface-500">
                    ×{g.items.length}
                  </span>
                </span>
                <span className="text-xs text-surface-500">
                  drop duplicates → save{" "}
                  <span className="font-semibold text-saver-dim">{inrToLocal(g.redundantINR, residence)}/{period}</span>
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {g.items.map((a) => {
                  const keep = a.service.id === g.recommended.service.id;
                  return (
                    <span
                      key={a.service.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm ${
                        keep
                          ? "border-saver/40 bg-saver/10 font-semibold text-surface-950"
                          : "border-surface-200 bg-surface-50 text-surface-500"
                      }`}
                    >
                      <BrandIcon slug={a.service.iconSlug} monogram={a.service.monogram} color={a.service.brandColor} size={22} />
                      {a.service.name}
                      {keep ? (
                        <span className="inline-flex items-center gap-0.5 text-xs text-saver-dim">
                          <Check className="h-3 w-3" aria-hidden="true" /> keep
                        </span>
                      ) : (
                        <span className="text-xs text-surface-400 line-through">drop</span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Claude refinement */}
      <div className="mt-6 border-t border-surface-200 pt-5">
        {!keyPresent ? (
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-surface-800">
              <Sparkles className="h-4 w-4 text-accent-violet" aria-hidden="true" />
              Get a smarter, reasoned analysis with Claude
            </p>
            <p className="mt-1 text-xs text-surface-500">
              Bring your own Anthropic API key. It's stored only in this browser (localStorage) and sent
              directly to Anthropic — never to us. Don't use a shared/production key on a public deployment.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <div className="relative flex-1 sm:min-w-[280px]">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" aria-hidden="true" />
                <label htmlFor="claude-key" className="sr-only">Anthropic API key</label>
                <input
                  id="claude-key"
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveKey()}
                  placeholder="sk-ant-..."
                  className="focus-ring w-full rounded-xl border border-surface-200 bg-white py-2.5 pl-9 pr-3 text-sm text-surface-950 placeholder:text-surface-400"
                />
              </div>
              <button onClick={saveKey} disabled={!keyInput.trim()} className="btn-primary">
                Save key
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-surface-800">
                <Sparkles className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                Claude is ready
              </p>
              <button onClick={forgetKey} className="mt-0.5 text-xs text-surface-400 underline-offset-2 hover:text-surface-700 hover:underline">
                Forget API key
              </button>
            </div>
            <button onClick={run} disabled={loading || analyses.length === 0} className="btn-primary">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" /> {result ? "Re-analyze with Claude" : "Analyze with Claude"}
                </>
              )}
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-accent-rose/30 bg-accent-rose/10 p-3 text-sm text-accent-rose">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        {result && (
          <div className="mt-5 animate-fade-in space-y-4">
            <div className="rounded-xl border border-accent-violet/20 bg-accent-violet/[0.06] p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-violet">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Claude's read
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-surface-800">{result.summary}</p>
            </div>

            {result.overlaps.map((o, i) => (
              <div key={i} className="rounded-xl border border-surface-200 bg-white/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-base font-semibold text-surface-950">{o.function}</p>
                  {o.monthlySavingINR > 0 && (
                    <span className="rounded-md bg-saver/10 px-2 py-0.5 text-sm font-semibold text-saver-dim">
                      save {inrToLocal(o.monthlySavingINR, residence)}/{period}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-saver/40 bg-saver/10 px-2 py-1 font-medium text-surface-950">
                    <Check className="h-3.5 w-3.5 text-saver-dim" aria-hidden="true" /> Keep {o.keep}
                  </span>
                  {o.drop.map((d) => (
                    <span key={d} className="inline-flex items-center gap-1 rounded-lg border border-surface-200 bg-surface-50 px-2 py-1 text-surface-500">
                      <X className="h-3.5 w-3.5 text-accent-rose" aria-hidden="true" /> {d}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-surface-600">{o.reason}</p>
              </div>
            ))}

            {result.tips.length > 0 && (
              <div className="rounded-xl border border-surface-200 bg-white/50 p-4">
                <p className="mb-2 text-sm font-semibold text-surface-950">Other tips</p>
                <ul className="space-y-1.5">
                  {result.tips.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-surface-600">
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-violet" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
