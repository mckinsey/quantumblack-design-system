# QB Design Library

Vite + React Router + shadcn/ui component registry for the QB Design System.

## Stack

- Vite, React 19, React Router v7, TypeScript, Tailwind CSS v4
- TanStack Query for data fetching on component detail pages
- Components built on **Base UI** primitives, styled to the QBDS design spec
- Registry generated via `npx shadcn build` → `public/r/`

**Which primitive to use:** Base UI (`@base-ui/react`) is the target for all components. Use `useRender` + `mergeProps` from `@base-ui/react/use-render` and `@base-ui/react/merge-props` for polymorphic hosts (replacing shadcn `asChild`). Before adding a primitive, check the imports in the file you're editing and in the closest sibling in `src/components/ui/`.

## Key commands

```bash
npm run dev             # rebuild registry + dev server (port 4123)
npm run build           # rebuild registry + Vite production build → dist/
npm run preview         # preview production build (port 4123)
npm run registry:build  # rebuild registry only
npm run lint            # ESLint + Prettier (check)
npm run prettier:fix    # apply Prettier formatting
```

## Icons

Icons use the **Material Symbols Sharp** variable font via `<Icon icon="search" />`. Ligature names are Google's snake_case (e.g. `keyboard_arrow_down`, `check_circle`). No per-icon files or codegen — any icon in the font catalog works.

Wrap icons in `<IconShell>` for QBDS size and opacity. For interactive icons (e.g. in a button), pass `hoverable`. Use `disabled` for disabled state. Passes size to `<Icon>`:

```tsx
<IconShell size="sm" variant="secondary">
  <Icon icon="search" />
</IconShell>

<IconShell hoverable>
  <Icon icon="edit" />
</IconShell>

<IconShell type="custom" className="text-status-success" variant="primary">
  <Icon icon="check" />
</IconShell>
```

Optical-size contract (same as Figma): `sm` → 20dp@wght400, `default` → 24dp@wght300, `lg` → 40dp@wght300 via `fontVariationSettings`. Set `size` on `<Icon>` directly when not using `IconShell`.

Registry: `npx shadcn add icon` ships `icon.tsx` and appends the Google Fonts `@import` to the consumer's CSS.

**Tests (`src/tests/icon-shell.test.tsx`):** functional only — demos render, `data-slot`, children, prop combos don't crash. Do not assert Tailwind classes, opacity tokens, or `cva` output.

## What are you doing?

Find the task, open the file, follow it. A workflow (`.agents/workflows/`) is the entry point when one exists; it names the skill and the inputs. Otherwise go straight to the skill. Skills live in `.agents/skills/` and are symlinked into `.claude/skills/` by `npm install`.

| Task                                          | Start with                                                                             |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| New component from Figma (no `ui/<name>.tsx`) | [add-component](.agents/workflows/add-component.md)                                    |
| Update an existing component to match Figma   | [figma-parity](.agents/skills/figma-parity/SKILL.md)                                   |
| Figma Code Connect mapping only               | [code-connect](.agents/skills/code-connect/SKILL.md)                                   |
| Designers changed Figma variables             | [figma-token-sync](.agents/skills/figma-token-sync/SKILL.md)                           |
| Build an app or page that consumes QBDS       | [qb-frontend-react](.agents/skills/qb-frontend-react/SKILL.md)                         |
| Read any Figma link                           | [figma-extract](.agents/skills/figma-extract/SKILL.md)                                 |
| Anything else (bug fix, demo, test, docs, CI) | This file and [CONTRIBUTING.md](CONTRIBUTING.md); PR title per `docs/PULL_REQUESTS.md` |

Workflow format and rules: [.agents/workflows/README.md](.agents/workflows/README.md).

## Figma

Whenever reading a Figma link, use the [figma-extract](.agents/skills/figma-extract/SKILL.md) skill to extract component info (link inventory, properties, structure).

## Before raising a PR

PR title and description: [docs/PULL_REQUESTS.md](docs/PULL_REQUESTS.md) (`<type>(<scope>):` format, types, scopes, summary rules).

- [ ] `npm run build` passes
- [ ] `npm run lint` passes
- [ ] `registry.json` updated and `npm run registry:build` run (if component added/changed)
- [ ] Figma spec matched: new component → [create-qbds-component](.agents/skills/create-qbds-component/SKILL.md); update existing → [figma-parity](.agents/skills/figma-parity/SKILL.md)
