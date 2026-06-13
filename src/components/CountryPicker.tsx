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
      className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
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
            className={`focus-ring flex cursor-pointer items-center gap-1.5 rounded-lg font-medium transition-colors duration-200 ${pad} ${
              active
                ? code === "IN"
                  ? "bg-white text-saver shadow-sm"
                  : "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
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
