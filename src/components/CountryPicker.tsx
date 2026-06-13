import { SOURCE_COUNTRIES, type CountryCode } from "@/data/countries";
import { Flag } from "./Flag";

interface CountryPickerProps {
  value: CountryCode;
  onChange: (code: CountryCode) => void;
  countries?: CountryCode[];
  size?: "sm" | "md";
  label?: string;
}

/** Segmented control for picking the country a subscription is billed from. */
export function CountryPicker({
  value,
  onChange,
  countries = SOURCE_COUNTRIES,
  size = "md",
  label = "Billed from",
}: CountryPickerProps) {
  const pad = size === "sm" ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-sm";
  return (
    <div
      className="flex flex-wrap items-center gap-0.5 rounded-xl border border-surface-200 bg-white/60 p-1"
      role="group"
      aria-label={label}
    >
      {countries.map((code) => {
        const active = value === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            aria-pressed={active}
            className={`focus-ring flex cursor-pointer items-center gap-1.5 rounded-lg font-semibold transition-all duration-200 ${pad} ${
              active
                ? "bg-gradient-to-br from-saver to-accent-cyan text-white shadow-[0_4px_14px_-3px_rgba(16,185,129,0.5)] ring-1 ring-white/40"
                : "text-surface-500 hover:bg-surface-100 hover:text-surface-900"
            }`}
          >
            <Flag code={code} className={size === "sm" ? "h-3 w-5" : "h-3.5 w-5"} />
            {code}
          </button>
        );
      })}
    </div>
  );
}
