---
name: qb-frontend-react
description: 'Build any front-end UI feature in four confirmed steps: requirements, UX, UI structure, build. Use for dashboards, app shells, new pages, in-app features, greenfield apps or chart wiring. React by default, Angular on request; uses QuantumBlack Design System (QBDS / @qbds) by default for React; if the user names another framework or design system, use that instead.'
---

# qb-frontend-react

Whenever the user wants to build any UI, they go through **four steps**. Each step ends with the user confirming before the next begins. No UI code is written until step 3 is confirmed.

| #   | Step             | What happens                                          | The user confirms                             | Open                                         |
| --- | ---------------- | ----------------------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| 1   | **Requirements** | Agree the goal, where it lands, and what is in scope  | What we are building and where                | [requirements.md](reference/requirements.md) |
| 2   | **UX design**    | Turn the goal into screens (stories) that complete it | What each screen shows and does               | [ux-design.md](reference/ux-design.md)       |
| 3   | **UI structure** | Choose components, layout and tokens for each screen  | The page structure and any change from step 2 | [ui-structure.md](reference/ui-structure.md) |
| 4   | **Build**        | Implement the confirmed plan, no redesign             | Review the finished result                    | [build.md](reference/build.md)               |

Open only the doc for the current step; do not read later ones early. If requirements or design change mid-way, follow [re-run.md](reference/re-run.md).

## Just build

If the user says “just build” (or equivalent) with a clear brief, skip the confirmations only. Still run all four steps and choose the best options.

## Framework

Default is React. Use Angular when the user says so, or when the host app is Angular (look at its `package.json` and `angular.json`). Step 1 records it as `framework` so the user can correct it. Steps 1 to 3 are the same for every framework; only the scaffold, wiring and build details differ, and they live in one file per framework:

| `framework` | Open for scaffold, wiring, testing, charts               |
| ----------- | -------------------------------------------------------- |
| React       | [frameworks/react.md](reference/frameworks/react.md)     |
| Angular     | [frameworks/angular.md](reference/frameworks/angular.md) |

Any other framework: use the same headings as those files, fill them from the framework's official docs, and say so to the user.

QBDS is React only. If the user wants Angular with QBDS, say it isn't available and ask which Angular design system to use instead (for example Angular Material).

## Design system

For React the default is QBDS: load [qbds-library](../qbds-library/SKILL.md), even if the brief doesn't say “QBDS”. For any other framework there is no default; ask in step 1. If the user names another design system, use its skill or docs and the host app's own components, use the generic [ui-structure.md](reference/ui-structure.md), and don't load `qbds-library`. Never mix two design systems in one plan. Step 1 records it as `designSystem` so the user can correct it.

## Showing a step to the user

Keep the plan as JSON internally (e.g. `plans/<id>.ui-plan.json`, or in memory). At each step:

1. **Markdown first** — a short summary the user can scan and approve (headings, bullets, tables). The audience is non-technical, so explain the impact and the reasoning. “Vite vs Next.js” alone is not useful; say why one fits.
2. **JSON last** — the stage object in a `json` block at the bottom.

Ask for confirmation on the Markdown summary.
