import { useState } from "react";
import { Sparkles, X, AlertCircle, ChevronDown } from "lucide-react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { inrToLocal, type Billing, type ServiceAnalysis } from "@/lib/calc";
import type { OverlapSummary, BundleOpportunity } from "@/lib/summary";

interface AiAdviceProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  totalSpendINR: number;
  totalSavingsINR: number;
  overlaps: OverlapSummary[];
  bundles: BundleOpportunity[];
}

export function AiAdvice({
  analyses,
  residence,
  billing,
  totalSpendINR,
  totalSavingsINR,
  overlaps,
  bundles,
}: AiAdviceProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function fetchAdvice() {
    setLoading(true);
    setError("");
    setText("");
    setOpen(true);

    const period = billing === "monthly" ? "mo" : "yr";

    try {
      const res = await fetch("/api/ai-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          residence: COUNTRIES[residence].name,
          billing,
          services: analyses.map((a) => ({
            name: a.service.name,
            plan: a.plan.label,
            localPrice: `${COUNTRIES[a.fromCountry].symbol}${a.localPrice?.toFixed(2) ?? "?"}`,
            indiaPrice: a.indiaPrice != null ? `₹${a.indiaPrice.toFixed(0)}` : "not available",
            savingsPct: Math.round(a.savingsPct),
            verdict: a.verdict,
          })),
          totalSpend: `${inrToLocal(totalSpendINR, residence)}/${period}`,
          totalSavings: `${inrToLocal(totalSavingsINR, residence)}/${period}`,
          overlaps: overlaps.map((o) => `${o.title} (${o.verdict})`),
          bundles: bundles.map((b) => b.title),
        }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Anthropic streaming sends JSON events; extract text deltas
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ")) {
            try {
              const json = JSON.parse(line.slice(6));
              if (json.type === "content_block_delta" && json.delta?.type === "text_delta") {
                setText((t) => t + json.delta.text);
              }
            } catch {
              // non-JSON line, skip
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Check your ANTHROPIC_API_KEY env var.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-up mt-4 rounded-2xl border border-accent-violet/20 bg-accent-violet/[0.04]">
      {/* trigger row */}
      <button
        onClick={open ? () => setOpen(false) : fetchAdvice}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-violet/10">
            <Sparkles className="h-4 w-4 text-accent-violet" />
          </span>
          <span>
            <span className="block font-display text-base font-semibold text-surface-950">
              Get AI analysis
            </span>
            <span className="text-xs text-surface-500">
              Personalised action plan from Claude
            </span>
          </span>
        </span>
        <span className="flex items-center gap-2 shrink-0">
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent-violet border-t-transparent" />
          )}
          {!loading && text && (
            <ChevronDown
              className={`h-4 w-4 text-surface-400 transition-transform ${open ? "rotate-180" : ""}`}
            />
          )}
          {!loading && !text && (
            <span className="rounded-lg bg-accent-violet px-3 py-1.5 text-sm font-semibold text-white">
              Analyse →
            </span>
          )}
        </span>
      </button>

      {/* response panel */}
      {open && (
        <div className="border-t border-accent-violet/15 px-5 pb-5 pt-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-accent-rose/30 bg-accent-rose/10 p-4 text-sm text-accent-rose">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {(loading || text) && (
            <div className="prose prose-sm max-w-none text-surface-700">
              {text.split("\n").map((line, i) => {
                if (line.startsWith("- ") || line.startsWith("• ")) {
                  return (
                    <div key={i} className="mb-2 flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-violet" />
                      <p className="m-0 leading-relaxed">{line.slice(2)}</p>
                    </div>
                  );
                }
                if (/^\d+\./.test(line)) {
                  return (
                    <div key={i} className="mb-2 flex items-start gap-2">
                      <span className="shrink-0 font-display text-xs font-bold text-accent-violet">
                        {line.match(/^\d+/)?.[0]}.
                      </span>
                      <p className="m-0 leading-relaxed">{line.replace(/^\d+\.\s*/, "")}</p>
                    </div>
                  );
                }
                if (line.startsWith("**") && line.endsWith("**")) {
                  return <p key={i} className="mb-1 font-semibold text-surface-950">{line.slice(2, -2)}</p>;
                }
                return line ? <p key={i} className="mb-2 leading-relaxed">{line}</p> : null;
              })}
              {loading && (
                <span className="inline-block h-4 w-0.5 animate-pulse bg-accent-violet" />
              )}
            </div>
          )}

          {text && !loading && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-surface-400">Generated by Claude · Not financial advice</p>
              <button
                onClick={() => { setText(""); setError(""); fetchAdvice(); }}
                className="text-xs text-accent-violet underline underline-offset-2 hover:no-underline"
              >
                Regenerate
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
