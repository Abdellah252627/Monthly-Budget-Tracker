# Monthly Budget Tracker (Lite)

A simple, free single-page web app that lets users track their monthly salary and expenses with no login or signup required.

## Run & Operate

- `pnpm --filter @workspace/budget-tracker run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS (shadcn/ui components)
- No backend, no database — all state is client-side
- Data persistence: localStorage (keys: `budget-tracker-v2-salary`, `budget-tracker-v2-expenses`)

## Where things live

- `artifacts/budget-tracker/src/pages/home.tsx` — main single-page UI
- `artifacts/budget-tracker/src/hooks/use-budget.ts` — all budget state, localStorage persistence, and computed values
- `artifacts/budget-tracker/src/index.css` — theme tokens (Inter font, green/amber/red palette)

## Architecture decisions

- **No `type="number"` inputs** — both salary and amount fields use `type="text"` + `inputMode="decimal"` with a `toWesternNumeric()` normaliser to strip non-ASCII digit systems (Arabic-Indic, Persian, Devanagari) on every keystroke. Browser `type="number"` is locale-sensitive and can display non-standard numerals.
- **localStorage versioned at v2** — bumping the key suffix resets stale data for all existing sessions without a migration.
- **Clamped vs raw percentage** — `spentPercentage` is the raw ratio (can exceed 100); `spentPercentageClamped` drives bar width. The label shows "Over budget by X%" when raw > 100.
- **No dev banner** — `@replit/vite-plugin-dev-banner` is excluded so no Replit watermark appears when the app is shared.

## Product

Single page with four sections:
1. **Income** — Monthly Salary input
2. **Expenses** — Add/delete form + live list
3. **Summary** — Total Expenses + Remaining Balance (green/red), Budget Progress bar (green → amber → red at 70%/90%)
4. **Upgrade banner** — fixed footer nudge toward a hypothetical full version

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always bump the localStorage key version (`-v3`, etc.) rather than migrating old data — simpler and safer for a client-only app.
- The `toWesternNumeric()` function in `home.tsx` must stay in sync with `toMaxTwoDecimals()` — both run on every amount keystroke in sequence.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `README.md` at the project root for the user-facing project description
