# RupeeWise — NRI Subscription Arbitrage

A dashboard for non-resident Indians to compare what they pay for subscriptions in the
**US, UK, Germany or Canada** against **Indian pricing** — and see which services are worth
moving to Indian billing, which are globally priced (keep local), and which are geo-blocked traps.

## Features

- **Country onboarding** — pick where you're based; switch any time from the header.
- **26 services across 6 categories** — Music, Video, AI, Cloud & Storage, Tools, Professional.
- **Monthly ⇄ Annual toggle** — annual figures fall back to monthly×12 (marked `*`) when no annual plan exists.
- **Verdict engine** — every service gets one of four verdicts:
  - **Switch** — meaningful savings, manageable hurdles (e.g. YouTube Premium, Canva, LinkedIn).
  - **Marginal** — savings exist but the friction isn't worth it (e.g. iCloud+, Adobe CC from the US).
  - **Parity** — globally priced; keep local billing and stay compliant (e.g. Claude, Lovable, Copilot).
  - **Geo-blocked** — actively region-enforced or tied to local benefits; don't bother (e.g. Netflix, Prime, Disney+).
- **Hurdle intelligence** — per-service notes on payment-method requirements, account-region
  changes, and step-by-step how-tos where switching is viable.
- **"My stack" selection** — toggle the services you actually use; stats and the report are personalized. Persisted in `localStorage`.
- **Savings report** — printable/PDF-exportable report with headline numbers, a savings chart,
  a full breakdown table and an action plan.

## Tech stack

- [Vite](https://vitejs.dev) + [React 18](https://react.dev) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) — dark glassmorphism design system
- [Recharts](https://recharts.org) — savings visualization
- [Lucide](https://lucide.dev) icons + [Simple Icons](https://simpleicons.org) brand logos

## Getting started

```sh
npm install
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview the build
```

## Data & disclaimers

Prices are **indicative published list prices** (standard individual tiers) as of **June 2026**,
hardcoded in [`src/data/services.ts`](src/data/services.ts). FX rates are mid-market snapshots in
[`src/data/countries.ts`](src/data/countries.ts). Taxes (GST/VAT) and promotions may change totals.

Switching billing country can affect refund rights, bundled perks and tax invoices — always
re-verify on the provider's site and respect their terms of service. Not financial advice.
