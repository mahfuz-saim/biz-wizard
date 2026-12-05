# BizWizard

**No shop should close because it ran out of cash.**

BizWizard is a simple shop app for Bangladeshi mudi shops (neighbourhood grocery stores). Shopkeepers record buying, selling and baki (customer credit) in a few taps, and the app gives smart guidance on top: what to restock, what is overstocked, whom to collect baki from, whom not to give more credit, and a **14-day cash flow guard** that warns before the shop runs short of cash.

This repository is the **Round 1 submission for Aethermind 2026 (Daily Goods and Retail track)**: an interactive, frontend-only prototype filled with realistic demo data, where every action visibly changes the numbers on screen.

> **Important: all insights in this prototype are precomputed sample data.**
> The forecasts, reorder points, credit limits, risk bands, likely payment dates, the 14-day cash flows and today's action cards are static demo data in `src/data/`. This Round 1 prototype contains **no backend, no database, no API routes, no network calls, no localStorage and no AI or machine-learning code of any kind**. The app only applies simple arithmetic to that data when you record entries (subtract stock, add to dues, shift cash totals). Refreshing the page resets the demo.

## The problem

A mudi dokan runs on thin margins and a lot of informal credit. Shops rarely fail because nobody buys; they fail because cash runs out at the wrong moment: a big distributor order lands the same week customers are slow to pay their baki, and fast-moving staples run out while cash sits in slow stock. Shopkeepers keep this in their heads or in a khata. BizWizard puts it in front of them a week early, with one clear action for each problem.

## What you can try

| Screen | What it does |
|---|---|
| **Intro** (`/`) | Pitch, three benefits, *Open demo shop* or *Start as a new shop* |
| **Onboarding** | 3 skippable steps: shop basics, tap-to-add 20 common products with opening stock, up to 5 baki customers |
| **Today** | Cash in hand, baki outstanding, stock value · 14-day cash flow guard chart (red below zero) · ranked action cards (Collect, Restock, Skip reorder, Hold baki) · today's activity with Undo · quick-add expense |
| **Sell** | Product grid with stock limits, Cash/Baki, customer picker with “+ New customer”, credit-limit warning with *Sell anyway* or *Ask for partial cash*, baki-hold block, scripted **Demo voice** (3 Bangla phrases) |
| **Buy** | Pick products and quantities, edit unit cost, record the purchase |
| **Customers** | Sorted by due, filters (All, Due this week, High risk, On hold), search in English or বাংলা, detail with limit bar, risk reason, history, Record payment, SMS reminder preview |
| **Products** | Status chips (Understock, Healthy, Overstock, Learning), days of cover, cash tied up, detail with stock vs reorder point and a 30-day sales chart |
| **Expenses / Shop profile** | From the top-bar menu. Monthly expenses by category; a shop health summary with a mock “Share with distributor” preview |

English is the default; the **বাংলা** toggle translates every string and switches numbers and dates to Bangla digits (৳১,২৫,০০০). Taka amounts use Bangladeshi grouping (৳1,25,000).

## Play the story (5 steps for judges)

1. **See the cash warning.** Open the demo shop. The cash flow guard shows *Cash runs short on Dec 12*: the ৳20,000 distributor order pushes the forecast to −৳3,400.
2. **Collect from 3 customers.** Tap **Collect ৳4,200** on the first card and record payments from Shirin, Jamal and Nasir.
3. **Watch the forecast turn green.** Their expected payments move from Dec 15–18 to today; every day stays above zero and the banner says *You're covered for the next 14 days*.
4. **Trigger the limit warning.** Go to **Sell**, tap **Demo voice** twice (Karim's order on baki) and confirm: *This takes Karim to ৳1,900, over his safe limit of ৳1,500*. Try *Ask for partial cash*.
5. **Skip an overstocked reorder.** Back on Today, tap **Skip reorder** on the mustard oil card. The ৳3,000 planned purchase leaves the forecast.

Also try: *Restock → Share on WhatsApp → Mark as received* (stock up, cash down, planned outflow removed), *Hold baki* for Babul and then a baki sale to him, and **Undo** on any entry in Today's activity. The same steps are under **Demo controls** in the sidebar on desktop (top-bar menu → Demo controls on mobile), together with *Reset demo data*.

## How the numbers move (simple arithmetic only)

- Cash sale: cash += total, stock −= qty · Baki sale: due += total, stock −= qty · Partial cash: both, split
- Payment: due −= amount, cash += amount, and that customer's scheduled collection shrinks (cash arrives earlier)
- Purchase: stock += qty, cash −= cost (a restock linked to a planned outflow removes that outflow)
- Expense: cash −= amount (rent/electricity can mark the scheduled bill as paid)
- **Forecast(d) = cash now + d × (avg daily cash sales − avg daily small costs) + scheduled inflows ≤ d − scheduled outflows ≤ d**, recomputed on every change
- Days of cover = stock ÷ avg daily sales; below reorder point = understock, more than 3× normal cover = overstock

All state lives in memory (Zustand) as *seed data + a log of entries*; every number is derived from that, so **Undo** simply removes the entry and everything updates everywhere.

## Demo data

`src/data/` holds the typed demo data for *Maa Store (মা স্টোর), Mirpur, Dhaka*, with the demo date fixed at **Saturday, 5 December 2026**:

- `products.ts`: 31 FMCG items. 5 are close to running out, 3 are overstocked
- `customers.ts`: 25 baki customers (reliable, slow-but-steady and 3 high-risk with lowered limits)
- `transactions.ts`: 90 days of sales (cash and baki), purchases and expenses
- `cash.ts`: cash in hand, daily averages and the scheduled inflows/outflows for the next 14 days
- `insights.ts`: today's ranked action cards and the shop profile figures
- `emptyShop.ts`: the near-empty shop and 20-item starter catalogue used by onboarding
- `voice.ts`: the three scripted *Demo voice* phrases

Story-critical records are hand-written. The bulk 90-day history is generated by a small deterministic generator using a fixed-seed PRNG (`mulberry32`, seed `20261205`), so the data is identical on every load and build. Average daily sales and current dues are then derived from that history. `scripts/check-data.ts` runs before every build and fails it if the story stops adding up: for example, if the forecast no longer dips on days 6–8, if collecting the ৳4,200 doesn't turn every day green, or if a card total doesn't match the dues it names.

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit tests for the arithmetic and formatting
npm run check-data   # demo-data consistency checks
npm run build        # static export → out/
npm run preview      # serve out/ locally
```

## Deploy

The site is a fully static export (`output: 'export'`); `npm run build` writes everything to `out/`.

**Vercel**
1. Push this folder to a GitHub repository.
2. In Vercel, *Add New → Project*, import the repository. The framework preset is detected as Next.js; keep the defaults (build command `npm run build`, output is the static export).
3. Deploy. No environment variables are needed.

**GitHub Pages**
1. Push to a GitHub repository with `main` as the default branch.
2. In the repository, *Settings → Pages → Build and deployment → Source: GitHub Actions*.
3. The included workflow `.github/workflows/deploy-pages.yml` builds with `NEXT_PUBLIC_BASE_PATH=/<repo-name>` and publishes `out/`. The site appears at `https://<user>.github.io/<repo-name>/`.
   For a user site (`<user>.github.io`) or a custom domain, set `NEXT_PUBLIC_BASE_PATH` to an empty string in the workflow.

Any other static host works too: upload the contents of `out/`.

> Note for Windows builds: Next.js 16.5 writes some route-prefetch files into nested folders on Windows. `scripts/fix-export-windows.mjs` runs after `npm run build` and flattens them; on Linux/macOS (Vercel, GitHub Actions) it does nothing.

## Project structure

```
src/
  app/          routes: /, /onboarding, /today, /sell, /buy, /customers, /customers/[id],
                /products, /products/[id], /expenses, /profile
  components/   ActionCards, CashForecastChart, ProductPicker, CustomerPicker, badges (StatusChip…),
                AppFrame, Sidebar, BottomNav, TopBar, CartLines, Toaster, VoiceMock, CustomerDetail, ProductDetail, sheets, ui
  data/         products.ts, customers.ts, transactions.ts, cash.ts, insights.ts, emptyShop.ts, voice.ts
  store/        useShopStore.ts (Zustand, in memory only)
  i18n/         en.ts, bn.ts, translate.ts, useT.ts
  lib/          format.ts (taka, digits, dates), derive.ts (all arithmetic), stock.ts, generate.ts, dates.ts
scripts/        check-data.ts (pre-build data checks), fix-export-windows.mjs
```

Detail pages for the demo's customers and products are pre-built with `generateStaticParams`. Customers and products added during a session open in a bottom sheet instead.

## AI tools used

- **Claude Code** (Anthropic's coding agent, running the Claude Opus 5.5 model) was used to plan and write the code, the demo data, the translations and this README.

No AI is used *inside* the app.

## Open-source libraries

Runtime (shipped to the browser):
- [Next.js](https://nextjs.org) 16 (MIT): React framework, static export
- [React](https://react.dev) and React DOM 19 (MIT)
- [Zustand](https://github.com/pmndrs/zustand) (MIT): in-memory state
- [Recharts](https://recharts.org) (MIT): cash forecast and sales charts
- [lucide-react](https://lucide.dev) (ISC): icons
- Fonts via `next/font/google`, self-hosted at build time: [Inter](https://rsms.me/inter/) and [Hind Siliguri](https://fonts.google.com/specimen/Hind+Siliguri) (SIL Open Font License)

Build and development only:
- [Tailwind CSS](https://tailwindcss.com) 4 and `@tailwindcss/turbopack` (MIT)
- [TypeScript](https://www.typescriptlang.org) (Apache-2.0)
- [ESLint](https://eslint.org) and `eslint-config-next` (MIT)
- [tsx](https://github.com/privatenumber/tsx) (MIT): runs the data checks
- [Vitest](https://vitest.dev) (MIT): unit tests
- `serve` (MIT, fetched on demand by `npm run preview`): local static preview

## License

[MIT](LICENSE)
