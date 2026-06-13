import { useEffect, useMemo, useState } from "react";
import { type CountryCode } from "@/data/countries";
import { SERVICES } from "@/data/services";
import { analyzeService, type Billing } from "@/lib/calc";
import { Analysis } from "@/components/Analysis";
import { ReportView } from "@/components/ReportView";
import { StepCountry } from "@/components/StepCountry";
import { StepServices } from "@/components/StepServices";
import { StepSources } from "@/components/StepSources";
import { Stepper } from "@/components/Stepper";

const STORAGE_KEY = "rupeewise-v2";

const DEFAULT_STACK = [
  "netflix",
  "spotify",
  "youtube-premium",
  "chatgpt-plus",
  "google-one",
  "amazon-prime",
  "linkedin-career",
];

interface PersistedState {
  residence: CountryCode | null;
  selected: string[];
  sources: Record<string, CountryCode>;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as PersistedState;
      return { residence: p.residence ?? null, selected: p.selected ?? [], sources: p.sources ?? {} };
    }
  } catch {
    /* corrupted state — fall through to defaults */
  }
  return { residence: null, selected: DEFAULT_STACK, sources: {} };
}

const VALID_IDS = new Set(SERVICES.map((s) => s.id));

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const { residence, selected, sources } = state;

  // Resume at the furthest sensible step on reload.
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

  // Effective per-service source: fall back to residence when unset.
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
        return analyzeService(service, effectiveSources[id], billing);
      });
  }, [selected, effectiveSources, billing]);

  const setResidence = (code: CountryCode) => setState((s) => ({ ...s, residence: code }));

  const toggleService = (id: string) =>
    setState((s) => ({
      ...s,
      selected: s.selected.includes(id)
        ? s.selected.filter((x) => x !== id)
        : [...s.selected, id],
    }));

  const setSource = (id: string, code: CountryCode) =>
    setState((s) => ({ ...s, sources: { ...s.sources, [id]: code } }));

  const resetSources = () =>
    setState((s) => {
      const next: Record<string, CountryCode> = {};
      for (const id of s.selected) next[id] = s.residence ?? "US";
      return { ...s, sources: next };
    });

  // ── render ────────────────────────────────────────────────
  if (showReport && residence) {
    return (
      <ReportView
        analyses={selectedAnalyses}
        residence={residence}
        billing={billing}
        onBack={() => setShowReport(false)}
      />
    );
  }

  if (step === 0) {
    return (
      <div className="min-h-screen">
        <StepCountry value={residence} onSelect={setResidence} onContinue={() => goto(1)} />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 sm:px-6">
      <Stepper current={step} maxReached={maxReached} onJump={goto} />

      {step === 1 && (
        <StepServices
          selected={selected}
          onToggle={toggleService}
          onBack={() => goto(0)}
          onContinue={() => goto(2)}
        />
      )}

      {step === 2 && residence && (
        <StepSources
          selected={selected}
          sources={effectiveSources}
          residence={residence}
          onChange={setSource}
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
          onEdit={() => goto(1)}
          onReport={() => setShowReport(true)}
        />
      )}
    </div>
  );
}
