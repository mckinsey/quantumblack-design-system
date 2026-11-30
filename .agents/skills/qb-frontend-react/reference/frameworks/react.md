# React

Used when `requirements.framework` is `React` (the default). Steps 1 to 3 are in the main docs; this file holds what changes at scaffold and build time.

## Scaffold

- With QBDS: the setup script from [`qbds-library` § Scaffold](../../../qbds-library/SKILL.md#scaffold). Vite by default, Next when the brief says Next / SSR.
- With another design system: `npm create vite@latest <folder> -- --template react-ts`, or `create-next-app` for Next / SSR. Then follow [delivery-modes.md](../delivery-modes.md#new-app-folder).

## Template syntax

`ui_structure.template` is a JSX tree, for example `<AppShell><Sidebar /><Main>…</Main></AppShell>`.

## Wiring

- Providers and theme at the app root (for example MUI `ThemeProvider` + `CssBaseline`).
- The path alias (`@/*`) in both the bundler config and `tsconfig`.
- Tailwind-based design systems: their stylesheet imported after Tailwind, and the dark/light class on `<html>`.

## Testing and lint

Vitest with React Testing Library is the usual choice. Radix and Base UI components need jsdom shims (`ResizeObserver`, pointer capture, `scrollIntoView`) in the test setup. Use the lint the starter generated.

## Charts

ECharts, called from a small wrapper component. Re-init on a theme toggle. Chart choice: [charts.md](../charts.md).
