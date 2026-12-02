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

Find the task, open the skill, follow it. Skills live in `.agents/skills/` and are linked into `.claude/skills/` by `npm install` (symlinks; junctions on Windows, no admin rights or Developer Mode needed). If linking fails, install still succeeds with a warning, and skills remain usable by path.

| Task                                              | Start with                                                                                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Any multi-step or remote task, unsure which skill | [run-task](.agents/skills/run-task/SKILL.md): picks the skills below, plans, and has [check-step](.agents/skills/check-step/SKILL.md) verify each step |
| New component from Figma (no `ui/<name>.tsx`)     | [create-qbds-component](.agents/skills/create-qbds-component/SKILL.md)                                                                                 |
| Update an existing component to match Figma       | [figma-parity](.agents/skills/figma-parity/SKILL.md)                                                                                                   |
| Figma Code Connect mapping only                   | [code-connect](.agents/skills/code-connect/SKILL.md)                                                                                                   |
| Designers changed Figma variables                 | [figma-token-sync](.agents/skills/figma-token-sync/SKILL.md)                                                                                           |
| Build an app or page that consumes QBDS           | [qb-frontend-react](.agents/skills/qb-frontend-react/SKILL.md)                                                                                         |
| Read any Figma link                               | [figma-extract](.agents/skills/figma-extract/SKILL.md)                                                                                                 |
| Anything else (bug fix, demo, test, docs, CI)     | This file and [CONTRIBUTING.md](CONTRIBUTING.md); PR title per `docs/PULL_REQUESTS.md`                                                                 |

## Remote and unattended runs

When a task comes from an issue or a cloud agent and no human is attached, run it with [run-task](.agents/skills/run-task/SKILL.md) and follow these rules:

- Take the inputs the chosen task or skill needs from the request (for example a Figma URL and component name for a new component; a bug fix needs neither). If a required input is missing, ask and stop.
- Start from fresh `origin/main`. One PR per task, opened as a **draft**.
- Skills that need Figma access (`figma-extract` and everything built on it) stop and report when the Figma MCP is unavailable. Do not build from memory.
- A skill's approval gate (for `create-qbds-component`, `api_gate`): post the artifact as a comment on the issue or PR, do not commit it, and **stop**. On a re-run, compare with the approved comment and stop again if it differs or cannot be found.
- Never commit Figma URLs; they go in the gitignored `.env`. Name the `FIGMA_URL_*` variables a maintainer must set in the PR body.
- Never invent tokens, props or Figma values. Missing data is a question.
- Before opening the PR: `npm run verify`, plus any skill-specific check (for example `npm run figma:parse`).

## Figma

Whenever reading a Figma link, use the [figma-extract](.agents/skills/figma-extract/SKILL.md) skill to extract component info (link inventory, properties, structure).

## Before raising a PR

PR title and description: [docs/PULL_REQUESTS.md](docs/PULL_REQUESTS.md) (`<type>(<scope>):` format, types, scopes, summary rules).

- [ ] `npm run build` passes
- [ ] `npm run lint` passes
- [ ] `registry.json` updated and `npm run registry:build` run (if component added/changed)
- [ ] Figma spec matched: new component → [create-qbds-component](.agents/skills/create-qbds-component/SKILL.md); update existing → [figma-parity](.agents/skills/figma-parity/SKILL.md)
