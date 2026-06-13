import { ArrowLeft, ArrowUpRight, CreditCard, Globe, Landmark, Printer, Scale, ShieldCheck, Wifi } from "lucide-react";
import { type CountryCode } from "@/data/countries";
import { SWITCH_METHOD_META, type SwitchMethod } from "@/data/services";
import { formatINR, inrToLocal, summarizePortfolio, type Billing, type ServiceAnalysis } from "@/lib/calc";
import { BrandIcon } from "./BrandIcon";

interface StepPlanProps {
  analyses: ServiceAnalysis[];
  residence: CountryCode;
  billing: Billing;
  onBack: () => void;
}

const METHOD_ORDER: SwitchMethod[] = ["web-billing", "store-region", "account-region", "key-redeem"];

export function StepPlan({ analyses, residence, billing, onBack }: StepPlanProps) {
  const summary = summarizePortfolio(analyses);
  const period = billing === "monthly" ? "month" : "year";

  const byMethod = METHOD_ORDER.map((method) => ({
    method,
    items: summary.switchable.filter((a) => a.service.switchMethod === method),
  })).filter((g) => g.items.length > 0);

  const anyIP = byMethod.some((g) => SWITCH_METHOD_META[g.method].needsIndiaIP);
  const yearlyINR = summary.totalSavingsINR * (billing === "monthly" ? 12 : 1);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-28 pt-10">
      <div className="animate-fade-up text-center">
        <p className="eyebrow">Step 5 — your plan</p>
        <h2 className="headline mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">How to capture it.</h2>
        <p className="mx-auto mt-4 max-w-xl text-surface-600">
          A step-by-step plan to move your subscriptions to Indian billing — grouped by how
          each one is done, with the savings each move unlocks.
        </p>
      </div>

      {/* headline */}
      <div className="glass animate-fade-up mt-8 flex flex-col items-center justify-between gap-4 border-saver/25 p-6 sm:flex-row sm:p-7">
        <div>
          <p className="eyebrow">Total opportunity</p>
          <p className="mt-1 font-display text-4xl font-bold text-saver">
            {inrToLocal(summary.totalSavingsINR, residence)}
            <span className="text-base font-normal text-saver/50"> /{period}</span>
          </p>
          <p className="mt-1 text-sm text-surface-600">
            {formatINR(summary.totalSavingsINR)} in INR · across {summary.switchable.length} switchable
            service{summary.switchable.length === 1 ? "" : "s"} · {inrToLocal(yearlyINR, residence)}/year
          </p>
        </div>
        <button onClick={() => window.print()} className="btn-primary shrink-0">
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Save plan
        </button>
      </div>

      {/* what you'll need */}
      <section className="glass animate-fade-up mt-6 p-6">
        <h3 className="font-display text-xl font-semibold text-surface-950">What you'll need</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Landmark, t: "An Indian bank account", d: "A debit/credit card or UPI from an Indian bank (NRE/NRO works)." },
            { icon: CreditCard, t: "An Indian billing address", d: "For the account/store region and card verification." },
            {
              icon: Wifi,
              t: "An Indian IP at sign-up",
              d: anyIP
                ? "A few store/web services read your location when you switch — easiest done while you're in India."
                : "None of your switchable services check location — no India IP needed.",
            },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-saver/15 text-saver">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-surface-950">{t}</p>
                <p className="text-xs text-surface-500">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* methods */}
      {byMethod.length === 0 ? (
        <div className="glass animate-fade-up mt-6 p-8 text-center">
          <p className="font-display text-xl text-surface-950">Nothing to switch right now.</p>
          <p className="mt-2 text-sm text-surface-600">
            Your selected services are either globally priced, already on India billing, or
            geo-blocked. That's the compliant, low-effort outcome — keep them local.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {byMethod.map((group, gi) => {
            const meta = SWITCH_METHOD_META[group.method];
            const groupSavings = group.items.reduce((s, a) => s + a.savingsINR, 0);
            return (
              <section key={group.method} className="glass animate-fade-up overflow-hidden" style={{ animationDelay: `${gi * 60}ms` }}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-200 bg-surface-50 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-saver font-display text-sm font-semibold text-white">
                      {gi + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-surface-950">{meta.label}</h3>
                      <p className="text-xs text-surface-500">{meta.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {meta.needsIndiaIP && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-accent-amber/40 bg-accent-amber/10 px-2.5 py-1 text-xs font-medium text-accent-amber">
                        <Globe className="h-3 w-3" aria-hidden="true" /> India IP at sign-up
                      </span>
                    )}
                    <span className="rounded-full border border-saver/30 bg-saver/10 px-2.5 py-1 text-xs font-medium text-saver">
                      save {inrToLocal(groupSavings, residence)}/{period === "month" ? "mo" : "yr"}
                    </span>
                  </div>
                </div>

                <ul className="flex flex-wrap gap-2 border-b border-surface-200 p-5">
                  {group.items.map((a) => (
                    <li key={a.service.id} className="flex items-center gap-2 rounded-xl border border-surface-200 bg-white/60 px-3 py-2">
                      <BrandIcon slug={a.service.iconSlug} monogram={a.service.monogram} color={a.service.brandColor} size={28} />
                      <span className="text-sm font-medium text-surface-950">{a.service.name}</span>
                      <span className="text-xs text-surface-500">{a.plan.label}</span>
                      <span className="text-sm font-semibold text-saver">+{inrToLocal(a.savingsINR, residence)}</span>
                    </li>
                  ))}
                </ul>

                <ol className="space-y-3 p-5">
                  {meta.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-saver/40 bg-saver/15 font-display text-xs font-semibold text-saver">
                        {i + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-surface-700">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      )}

      {/* keep-local note */}
      {(summary.blocked.length > 0 || summary.parity.length > 0) && (
        <section className="glass animate-fade-up mt-5 p-6">
          <h3 className="font-display text-lg font-semibold text-surface-950">Leave these alone</h3>
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-surface-600">
            {summary.blocked.length > 0 && (
              <p>
                <span className="font-semibold text-accent-rose">Geo-blocked: </span>
                {summary.blocked.map((a) => a.service.name).join(", ")} — region-enforced or tied to local
                benefits. Switching breaks the service or violates terms.
              </p>
            )}
            {summary.parity.length > 0 && (
              <p>
                <span className="font-semibold text-surface-700">No real gain: </span>
                {summary.parity.map((a) => a.service.name).join(", ")} — globally priced, marginal, or already
                on India billing. Keep them as they are.
              </p>
            )}
          </div>
        </section>
      )}

      {/* legal disclaimer */}
      <section className="animate-fade-up mt-6 rounded-2xl border border-accent-rose/20 bg-accent-rose/[0.06] p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-rose/15 text-accent-rose">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-surface-950">
              Do this legally
              <ShieldCheck className="h-4 w-4 text-saver" aria-hidden="true" />
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-surface-700">
              This planner assumes you are an NRI (or have genuine ties to India) — a real Indian bank
              account, an Indian address, and the legal right to transact there. It exists to help you
              access pricing you're <span className="font-medium text-surface-950">legitimately entitled to</span>, not
              to fake a residency you don't have.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-surface-600">
              {[
                "Don't misrepresent your location or residency. Use these methods only where you have genuine ties to India — faking it can breach a provider's terms and, in places, the law.",
                "Always follow each provider's terms, your tax obligations, and applicable local laws. When unsure, don't switch.",
                "Prices and rules change — re-verify on the provider's site. This is not legal, tax, or financial advice.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-rose" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* byline */}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 border-t border-surface-200 pt-6 text-center sm:flex-row sm:gap-5">
        <p className="text-sm text-surface-500">
          Designed &amp; built by{" "}
          <a
            href="https://www.abhishek221b.app"
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring rounded font-semibold text-surface-800 underline decoration-saver/40 decoration-2 underline-offset-2 transition-colors hover:text-saver"
          >
            Abhishek Sengupta
          </a>
        </p>
        <span className="hidden h-4 w-px bg-surface-200 sm:block" aria-hidden="true" />
        <a
          href="https://www.abhishek221b.app"
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring group inline-flex items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-saver transition-colors hover:text-saver/80"
        >
          Explore other tools
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </div>

      {/* footer nav */}
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-surface-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
          <button onClick={onBack} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to savings
          </button>
          <button onClick={() => window.print()} className="btn-primary">
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save plan
          </button>
        </div>
      </div>
    </div>
  );
}
