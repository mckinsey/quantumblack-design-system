---
name: create-qbds-component
description: End-to-end QBDS skill — spec through registry for a new component from Figma. Use when src/components/ui/<name>.tsx does not exist. Triggers — "add a new component", "create the <name> component", "build <name> from Figma", or a figma.com URL for a missing ui file. Do not use for updates (figma-parity), token sync (figma-token-sync), or Code Connect-only edits (code-connect).
---

# Workflow

Execute the following steps strictly in order. Do not start a step until the previous one is complete and verified.
The only approval point is **api_gate** (step 3): stop there and wait for confirmation. Other steps run without pausing; show a short summary after each. Unattended runs: see [AGENTS.md — Remote and unattended runs](../../../AGENTS.md#remote-and-unattended-runs).

**Inputs:** Figma URL of the component set (with `node-id`) and a kebab-case component name. If `src/components/ui/<name>.tsx` already exists, stop and use [figma-parity](../figma-parity/SKILL.md). PR title: `feat(<name>): add <name> component`.

1. Run [figma-extract](../figma-extract/SKILL.md) skill and use the output for the next step.
2. [reference](../../../docs/qbds-react-components/reference.md)
3. [api](../../../docs/qbds-react-components/props.md) + [composition](../../../docs/qbds-react-components/composition.md) → **api_gate** (below). Confirm with the user before moving to next steps.
4. [build](../../../docs/qbds-react-components/build.md)
5. [demo](../../../docs/qbds-react-components/demos.md)
6. [tests](../../../docs/qbds-react-components/tests.md) — after `demo`; tests smoke-render every demo example
7. [code_connect](../code-connect/SKILL.md)
8. [publish](../../../docs/qbds-react-components/registry.md)
9. **exit_gate** (below)

## api_gate

Before `build`, output the API in two parts, then the demo plan:

1. **Composition** ([composition.md](../../../docs/qbds-react-components/composition.md)): the part list. One row per part: `Part | Purpose | Source | Why`. `Source` is `shadcn` (part exists in the closest shadcn component) or `extra`; every `extra` part needs a `Why` that passes the "adding a part" test.
2. **Props** ([props.md](../../../docs/qbds-react-components/props.md)): one table per part: `Prop | Type | Default | Source | Why`. `Source` is `shadcn` or `extra`; every `extra` prop needs a `Why` that passes the "adding a prop" test. An `extra` prop a `className` could cover is dropped, not justified — keep shadcn baseline props as-is.
3. **Demo plan**: `examples[]` names and what each proves.

Stop if an extra part or prop has no `Why`, if exports exceed the shadcn baseline plus the QBDS axes from the alignment table, or if the demo plan splits axis values or `show*` toggles into separate examples. Trim per [demos.md](../../../docs/qbds-react-components/demos.md).

## exit_gate

```bash
npm run verify && npm run figma:parse
```

`verify` = lint, typecheck, unit tests, registry build. Fix until both pass. Triage individually when `&&` hides failures. `npm run prettier:fix` for format. Prop surface change → return to `api`, re-show prop list, continue forward.

**Completeness review.** Before finishing, check the diff yourself and confirm each exists and is wired up; fix or report any gap:

- `src/components/ui/<name>.tsx`
- Demo `src/app/demo/[name]/ui/<name>.tsx`, imported and registered in `src/app/demo/[name]/index.tsx` (`exampleComponentMaps`, `examplesMeta`, `demos`)
- `src/tests/<name>.test.tsx`
- `registry.json` `registry:ui` entry listing the ui file
- `code-connect/<name>*.figma.ts` template(s) that map this component (open each; a similarly prefixed file for another component does not count), never `.figma.tsx`, with `FIGMA_URL_QBDS_*` placeholders in `.env.example`
- `docs/changelog/` entry only if existing consumers must change something

Ask before continuing when: Figma axis has no sensible React expression, sibling contradicts shadcn naming, export list exceeds closest shadcn sibling without Figma reason, or a new token is needed.
