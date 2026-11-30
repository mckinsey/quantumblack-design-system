# Angular

Used when `requirements.framework` is `Angular`. Steps 1 to 3 are in the main docs; this file holds what changes at scaffold and build time. Check the Angular CLI and design-system docs for the current version before running anything: commands and defaults change between releases.

## Scaffold

- New app: `ng new <folder>` with the options the brief needs (routing, stylesheet format, SSR only if asked). Follow [delivery-modes.md](../delivery-modes.md#new-app-folder) if the folder already has files.
- Design system: add it with its own schematic where it has one (Angular Material: `ng add @angular/material`). There is no QBDS for Angular.
- Components: standalone components, one folder per feature or page.

## Template syntax

`ui_structure.template` is an HTML template tree using the component selectors, for example `<app-shell><app-sidebar /><main>…</main></app-shell>`. Use the framework's built-in control flow (`@if`, `@for`) in the sketch rather than structural directives.

## Wiring

- Theme and design-system styles in the global stylesheet (for Angular Material, the theme in `styles.scss` and the animations or provider setup the docs call for).
- Providers in `app.config.ts` (router, HTTP client, any date adapter).
- Data access in an injectable service; the typed-fallback rule from [requirements.md](../requirements.md#check-the-data-source) applies the same way.

## Testing and lint

Use the runner the CLI generated, and keep the tests beside the code. For lint, add `angular-eslint` if the starter doesn't include it.

## Charts

ECharts through a small wrapper component or a maintained Angular wrapper, checked against the docs. Chart choice: [charts.md](../charts.md).

## Not yet validated

This file has not been used for a real build. After the first Angular build, record what got in the way here.
