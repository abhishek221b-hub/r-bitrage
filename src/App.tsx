import { useEffect, useMemo, useState } from "react";
import { type CountryCode } from "@/data/countries";
import { SERVICES } from "@/data/services";
import { analyzeService, type Billing } from "@/lib/calc";
import { Analysis } from "@/components/Analysis";
import { FxTicker } from "@/components/FxTicker";
import { ReportView } from "@/components/ReportView";
import { SiteFooter } from "@/components/SiteFooter";
import { StepCountry } from "@/components/StepCountry";
import { StepPlan } from "@/components/StepPlan";
import { StepServices } from "@/components/StepServices";
import { StepSources } from "@/components/StepSources";
import { Stepper } from "@/components/Stepper";

const STORAGE_KEY = "rupeewise-v3";

const DEFAULT_STACK: string[] = [];

interface PersistedState {
  residence: CountryCode | null;
  selected: string[];
  sources: Record<string, CountryCode>;
  plans: Record<string, string>;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as PersistedState;
      return {
        residence: p.residence ?? null,
        selected: p.selected ?? [],
        sources: p.sources ?? {},
        plans: p.plans ?? {},
      };
    }
  } catch {
    /* corrupted state — fall through to defaults */
  }
  return { residence: null, selected: DEFAULT_STACK, sources: {}, plans: {} };
}

const VALID_IDS = new Set(SERVICES.map((s) => s.id));

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const { residence, selected, sources, plans } = state;

  const initialStep = residence ? (selected.length > 0 ? 3 : 1) : 0;
  const [step, setStep] = useState(initialStep);
  const [maxReached, setMaxReached] = useState(initialStep);
  const [billing, setBilling] = useState<Billing>("monthly");
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const goto = (s: number) => {
    setStep(s);
    setMaxReached((m) => Math.max(m, s));
    window.scrollTo({ top: 0 });
  };

  const effectiveSources = useMemo(() => {
    const base = residence ?? "US";
    const out: Record<string, CountryCode> = {};
    for (const id of selected) out[id] = sources[id] ?? base;
    return out;
  }, [selected, sources, residence]);

  const selectedAnalyses = useMemo(() => {
    return selected
      .filter((id) => VALID_IDS.has(id))
      .map((id) => {
        const service = SERVICES.find((s) => s.id === id)!;
        return analyzeService(service, plans[id], effectiveSources[id], billing);
      });
  }, [selected, plans, effectiveSources, billing]);

  const setResidence = (code: CountryCode) => setState((s) => ({ ...s, residence: code }));

  const toggleService = (id: string) =>
    setState((s) => ({
      ...s,
      selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id],
    }));

  const setSource = (id: string, code: CountryCode) =>
    setState((s) => ({ ...s, sources: { ...s.sources, [id]: code } }));

  const setPlan = (id: string, planId: string) =>
    setState((s) => ({ ...s, plans: { ...s.plans, [id]: planId } }));

  const resetSources = () =>
    setState((s) => {
      const next: Record<string, CountryCode> = {};
      for (const id of s.selected) next[id] = s.residence ?? "US";
      return { ...s, sources: next };
    });

  // ── render ────────────────────────────────────────────────
  if (showReport && residence) {
    return (
      <ReportView analyses={selectedAnalyses} residence={residence} billing={billing} onBack={() => setShowReport(false)} />
    );
  }

  if (step === 0) {
    return (
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          <FxTicker />
        </div>
        <StepCountry value={residence} onSelect={setResidence} onContinue={() => goto(1)} />
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 sm:px-6">
      <Stepper current={step} maxReached={maxReached} onJump={goto} />
      <FxTicker />

      {step === 1 && (
        <StepServices selected={selected} onToggle={toggleService} onBack={() => goto(0)} onContinue={() => goto(2)} />
      )}

      {step === 2 && residence && (
        <StepSources
          selected={selected}
          sources={effectiveSources}
          plans={plans}
          residence={residence}
          onChangeSource={setSource}
          onChangePlan={setPlan}
          onResetAll={resetSources}
          onBack={() => goto(1)}
          onAnalyze={() => goto(3)}
        />
      )}

      {step === 3 && residence && (
        <Analysis
          analyses={selectedAnalyses}
          residence={residence}
          billing={billing}
          onBilling={setBilling}
          onChangeSource={setSource}
          onChangePlan={setPlan}
          onEdit={() => goto(1)}
          onReport={() => setShowReport(true)}
          onPlan={() => goto(4)}
        />
      )}

      {step === 4 && residence && (
        <StepPlan analyses={selectedAnalyses} residence={residence} billing={billing} onBack={() => goto(3)} />
      )}
    </div>
  );
}
