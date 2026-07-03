import { ArrowRight, BadgeCheck, FileText, Gem, Layers, Pencil, ShieldAlert, Wallet, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { COUNTRIES, FX_LAST_UPDATED, type CountryCode } from "@/data/countries";
import { PRICES_LAST_VERIFIED } from "@/data/services";
import { formatINR, inrToLocal, summarizePortfolio, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { summarizeStack } from "@/lib/summary";
import { ResidencyCheck } from "./ResidencyCheck";
import { ServiceCard } from "./ServiceCard";
import { SiteFooter } from "./SiteFooter";
import { StackAnalyzer } from "./StackAnalyzer";

interface AnalysisProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  onBilling: (b: Billing) => void;
  onChangeSource: (id: string, code: CountryCode) => void;
  onChangePlan: (id: string, planId: string) => void;
  onEdit: () => void;
  onReport: () => void;
  onPlan: () => void;
}

export function Analysis({
  analyses,
  residence,
  billing,
  onBilling,
  onChangeSource,
  onChangePlan,
  onEdit,
  onReport,
  onPlan,
}: AnalysisProps) {
  const [showOverlapModal, setShowOverlapModal] = useState(false);
  const [aiFrame, setAiFrame] = useState<string | null>(null);
  const [aiFrameLoading, setAiFrameLoading] = useState(false);
  const aiFrameFetched = useRef(false);

  const summary = summarizePortfolio(analyses);
  const { redundantINR, overlaps, bundles } = useMemo(
    () => summarizeStack(analyses, residence, billing),
    [analyses, residence, billing]
  );
  const period = billing === "monthly" ? "mo" : "yr";

  function openOverlapModal() {
    setShowOverlapModal(true);
    if (aiFrameFetched.current) return;
    aiFrameFetched.current = true;
    setAiFrameLoading(true);
    setAiFrame(null);

    fetch("/api/ai-advice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        residence: COUNTRIES[residence].name,
        wasteLocalFormatted: inrToLocal(redundantINR, residence),
        overlaps: overlaps.map((o) => ({
          title: o.title,
          verdict: o.verdict,
          saveFormatted: o.group.redundantINR > 0 ? inrToLocal(o.group.redundantINR, residence) : "",
        })),
        bundles: bundles.map((b) => ({
          title: b.title,
          saveFormatted: b.savingsINR > 0 ? inrToLocal(b.savingsINR, residence) : "",
        })),
      }),
    })
      .then(async (resp) => {
        if (!resp.ok || !resp.body) { setAiFrameLoading(false); return; }
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let text = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const d = JSON.parse(line.slice(6));
              if (d?.delta?.text) { text += d.delta.text; setAiFrame(text); }
            } catch { /* ignore */ }
          }
        }
        setAiFrameLoading(false);
      })
      .catch(() => setAiFrameLoading(false));
  }

  // Stable sort order — computed once per change in selected service set, not on tier/source switches.
  // Prevents cards from jumping position when savings amounts change mid-session.
  const sortedIds = useMemo(
    () => [...analyses].sort((a, b) => b.savingsINR - a.savingsINR).map((a) => a.service.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [analyses.map((a) => a.service.id).join(",")]
  );
  const sorted = sortedIds.map((id) => analyses.find((a) => a.service.id === id)!).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-6">
      {/* controls */}
      <section className="mt-9 flex flex-wrap items-end gap-4">
        <div className="animate-fade-up">
          <p className="eyebrow">Step 4 — your savings</p>
          <h2 className="headline mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">A clearer picture.</h2>
          <p className="mt-2 text-surface-600">
            {summary.usedCount} services · based in {COUNTRIES[residence].name} · adjust any tier or
            billing source below to re-run instantly.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-surface-200 bg-white/60 p-1" role="group" aria-label="Billing period">
            {(["monthly", "annual"] as Billing[]).map((b) => (
              <button
                key={b}
                onClick={() => onBilling(b)}
                aria-pressed={billing === b}
                className={`focus-ring cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors duration-200 ${
                  billing === b ? "liquid-glass rounded-lg text-saver" : "text-surface-500 hover:text-surface-800"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <button onClick={onEdit} className="btn-ghost">
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button onClick={onReport} className="btn-ghost">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Report
          </button>
        </div>
      </section>

      {/* bento stats */}
      <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Savings summary">
        <div className="glass animate-fade-up p-5">
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <Wallet className="h-4 w-4 text-accent-cyan" aria-hidden="true" /> Current spend
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {inrToLocal(summary.localTotalINR, residence)}
            <span className="text-sm font-normal text-surface-500">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">{formatINR(summary.localTotalINR)} in INR</p>
        </div>

        <div className="glass animate-fade-up relative overflow-hidden border-saver/25 p-5" style={{ animationDelay: "60ms" }}>
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-saver/10 blur-2xl" aria-hidden="true" />
          <div className="mb-3 flex items-center gap-2 text-sm text-saver">
            <Gem className="h-4 w-4" aria-hidden="true" /> Potential savings
          </div>
          <p className="font-display text-3xl font-bold text-saver">
            {inrToLocal(summary.totalSavingsINR, residence)}
            <span className="text-sm font-normal text-saver/50">/{period}</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">
            {formatINR(summary.totalSavingsINR)} · −{Math.round(summary.savingsPct)}% of spend
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <BadgeCheck className="h-4 w-4 text-saver" aria-hidden="true" /> Worth switching
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {summary.switchable.length}
            <span className="text-sm font-normal text-surface-500">of {summary.usedCount}</span>
          </p>
          <p className="mt-1 truncate text-sm text-surface-500">
            {summary.switchable.length > 0 ? summary.switchable.map((a) => a.service.name).join(", ") : "Nothing to switch"}
          </p>
        </div>

        <div className="glass animate-fade-up p-5" style={{ animationDelay: "180ms" }}>
          <div className="mb-3 flex items-center gap-2 text-sm text-surface-600">
            <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" /> Keep as-is
          </div>
          <p className="font-display text-3xl font-bold text-surface-950">
            {summary.blocked.length + summary.parity.length}
            <span className="text-sm font-normal text-surface-500">services</span>
          </p>
          <p className="mt-1 text-sm text-surface-500">
            {summary.blocked.length} geo-blocked · {summary.parity.length} no gain
          </p>
        </div>
      </section>

      {/* CTA to action plan */}
      {summary.switchable.length > 0 && (
        <div className="glass animate-fade-up mt-4 flex flex-col items-start justify-between gap-3 border-saver/25 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-semibold text-surface-950">Ready to capture it?</p>
            <p className="text-sm text-surface-600">
              Get a step-by-step plan to move {summary.switchable.length} subscription
              {summary.switchable.length > 1 ? "s" : ""} to Indian billing — the right way.
            </p>
          </div>
          <button onClick={onPlan} className="btn-primary shrink-0">
            Build my action plan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* overlap trigger */}
      {(overlaps.length > 0 || bundles.length > 0) && (
        <div className="animate-fade-up mt-4 rounded-2xl p-[2px]" style={{ background: "linear-gradient(135deg, #a78bfa, #f59e0b, #34d399, #60a5fa)" }}>
          <button
            onClick={openOverlapModal}
            className="flex w-full items-center justify-between gap-3 rounded-[14px] bg-white/95 px-5 py-4 text-left transition-colors hover:bg-white"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-violet/10">
                <Layers className="h-4 w-4 text-accent-violet" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-base font-semibold text-surface-950">Are you paying twice?</span>
                <span className="text-xs text-surface-500">
                  {overlaps.length > 0 && `${overlaps.length} overlap${overlaps.length > 1 ? "s" : ""}`}
                  {overlaps.length > 0 && bundles.length > 0 && " · "}
                  {bundles.length > 0 && `${bundles.length} bundle opportunit${bundles.length > 1 ? "ies" : "y"}`}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-accent-violet/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-violet">
                ✦ AI powered
              </span>
              {redundantINR > 0 && (
                <span className="rounded-full bg-accent-amber/15 px-3 py-1 text-sm font-semibold text-accent-amber">
                  ~{inrToLocal(redundantINR, residence)}/mo waste
                </span>
              )}
              <span className="rounded-lg bg-accent-violet px-3 py-1.5 text-sm font-semibold text-white">Review →</span>
            </span>
          </button>
        </div>
      )}

      {/* residency / ToS compliance check */}
      <ResidencyCheck analyses={analyses} residence={residence} />

      {/* overlap modal */}
      {showOverlapModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Stack overlap analysis"
        >
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-surface-950/40 backdrop-blur-sm"
            onClick={() => setShowOverlapModal(false)}
          />
          {/* panel */}
          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-surface-100 bg-white/95 px-5 py-4 backdrop-blur">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                <span className="font-display text-base font-semibold text-surface-950">Are you paying twice?</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-violet/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-violet">
                  ✦ AI
                </span>
              </div>
              <button
                onClick={() => setShowOverlapModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-100 text-surface-500 hover:bg-surface-200 transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <StackAnalyzer analyses={analyses} residence={residence} billing={billing} aiFrame={aiFrame} aiFrameLoading={aiFrameLoading} />
            </div>
          </div>
        </div>
      )}

      {/* service grid */}
      <main className="mt-6 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((a, i) => (
          <ServiceCard
            key={a.service.id}
            analysis={a}
            billing={billing}
            residence={residence}
            onChangeSource={(code) => onChangeSource(a.service.id, code)}
            onChangePlan={(planId) => onChangePlan(a.service.id, planId)}
            index={i}
          />
        ))}
      </main>

      <SiteFooter showFxNote />
    </div>
  );
}
