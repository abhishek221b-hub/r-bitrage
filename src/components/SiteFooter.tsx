import { ArrowUpRight, Scale } from "lucide-react";
import { COUNTRIES, FX_LAST_UPDATED } from "@/data/countries";
import { PRICES_LAST_VERIFIED } from "@/data/services";

const SITE_URL = "https://www.abhishek221b.app";

interface SiteFooterProps {
  /** include the FX / prices indicative note (used on the results pages) */
  showFxNote?: boolean;
}

export function SiteFooter({ showFxNote = false }: SiteFooterProps) {
  return (
    <footer className="mx-auto mt-14 max-w-4xl px-1 pb-10 text-center">
      {/* stay-legal disclaimer */}
      <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-2xl border border-accent-rose/25 bg-accent-rose/[0.06] p-4 text-left">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-rose/15 text-accent-rose">
          <Scale className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-xs leading-relaxed text-surface-600">
          <span className="font-semibold text-surface-800">Stay legal.</span> This planner assumes you
          are an NRI with genuine ties to India — a real Indian bank account, an Indian address, and the
          legal right to transact there. It's for accessing pricing you're legitimately entitled to, not
          for faking residency, bypassing geo-restrictions, or breaching any provider's terms or local
          law. Always follow each provider's terms, your tax obligations and applicable laws. Not legal,
          tax, or financial advice.
        </p>
      </div>

      {showFxNote && (
        <p className="mt-5 text-xs leading-relaxed text-surface-500">
          Indicative list prices verified {PRICES_LAST_VERIFIED} · FX snapshot {FX_LAST_UPDATED} ($1 ≈ ₹
          {COUNTRIES.US.fxToINR}, £1 ≈ ₹{COUNTRIES.UK.fxToINR}, €1 ≈ ₹{COUNTRIES.DE.fxToINR}, C$1 ≈ ₹
          {COUNTRIES.CA.fxToINR}) · always re-verify before switching billing country.
        </p>
      )}

      {/* byline + explore link */}
      <div className="mt-6 flex flex-col items-center justify-center gap-3 border-t border-surface-200 pt-6 sm:flex-row sm:gap-5">
        <p className="text-sm text-surface-500">
          Designed &amp; built by{" "}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring rounded font-semibold text-surface-800 underline decoration-saver/40 decoration-2 underline-offset-2 transition-colors hover:text-saver"
          >
            Abhishek Sengupta
          </a>
        </p>
        <span className="hidden h-4 w-px bg-surface-200 sm:block" aria-hidden="true" />
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring group inline-flex items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-saver transition-colors hover:text-saver/80"
        >
          Explore other tools
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
