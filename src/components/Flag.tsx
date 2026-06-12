import type { CountryCode } from "@/data/countries";

interface FlagProps {
  code: CountryCode;
  className?: string;
}

/** Simplified SVG country flags (no emoji — consistent across platforms). */
export function Flag({ code, className = "h-5 w-7" }: FlagProps) {
  const common = `${className} rounded-[3px] shadow-sm ring-1 ring-white/15`;
  switch (code) {
    case "IN":
      return (
        <svg viewBox="0 0 36 24" className={common} aria-label="India flag">
          <rect width="36" height="8" fill="#FF9933" />
          <rect y="8" width="36" height="8" fill="#FFFFFF" />
          <rect y="16" width="36" height="8" fill="#138808" />
          <circle cx="18" cy="12" r="3" fill="none" stroke="#000080" strokeWidth="0.8" />
          <circle cx="18" cy="12" r="0.7" fill="#000080" />
        </svg>
      );
    case "US":
      return (
        <svg viewBox="0 0 36 24" className={common} aria-label="United States flag">
          <rect width="36" height="24" fill="#B22234" />
          {[2, 6, 10, 14, 18, 22].map((y) => (
            <rect key={y} y={y} width="36" height="2" fill="#FFFFFF" />
          ))}
          <rect width="16" height="13" fill="#3C3B6E" />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle
              key={i}
              cx={2.5 + (i % 4) * 3.7}
              cy={2.5 + Math.floor(i / 4) * 4}
              r="0.8"
              fill="#FFFFFF"
            />
          ))}
        </svg>
      );
    case "UK":
      return (
        <svg viewBox="0 0 36 24" className={common} aria-label="United Kingdom flag">
          <rect width="36" height="24" fill="#012169" />
          <path d="M0,0 L36,24 M36,0 L0,24" stroke="#FFFFFF" strokeWidth="4.5" />
          <path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" strokeWidth="2" />
          <path d="M18,0 V24 M0,12 H36" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M18,0 V24 M0,12 H36" stroke="#C8102E" strokeWidth="4" />
        </svg>
      );
    case "DE":
      return (
        <svg viewBox="0 0 36 24" className={common} aria-label="Germany flag">
          <rect width="36" height="8" fill="#1f1f1f" />
          <rect y="8" width="36" height="8" fill="#DD0000" />
          <rect y="16" width="36" height="8" fill="#FFCE00" />
        </svg>
      );
    case "CA":
      return (
        <svg viewBox="0 0 36 24" className={common} aria-label="Canada flag">
          <rect width="36" height="24" fill="#FFFFFF" />
          <rect width="9" height="24" fill="#D80621" />
          <rect x="27" width="9" height="24" fill="#D80621" />
          <path
            d="M18 5 l1.2 2.6 2.2-1-0.7 2.7 2.8 0.4-2.1 1.9 1.1 2.5-2.9-0.9-0.4 2.8h-2.4l-0.4-2.8-2.9 0.9 1.1-2.5-2.1-1.9 2.8-0.4-0.7-2.7 2.2 1z"
            fill="#D80621"
          />
        </svg>
      );
  }
}
