---
name: add-component
summary: Add a new QBDS component from a Figma component set, spec through registry and Code Connect
skill: create-qbds-component
inputs:
  - name: figma_url
    required: true
    description: Figma URL of the component set (node-id required)
  - name: name
    required: true
    description: kebab-case component name, e.g. `file-tree`. Must not already exist in `src/components/ui/`
  - name: code_connect_urls
    required: false
    description: Figma node URLs for Code Connect, one per mapped variant set. Write them to the gitignored `.env` as `FIGMA_URL_QBDS_*` so `figma:parse` can run; never to a tracked file
  - name: api_approved
    required: false
    description: 'true once a human approved the API proposal from phase 1. Default: false'
needs: [figma]
branch: feat/<name>
pr_title: 'feat(<name>): add <name> component'
gate: npm run lint && npm run typecheck && npm run test:unit && npm run registry:build && npm run figma:parse
---

# add-component

Runs [create-qbds-component](../skills/create-qbds-component/SKILL.md). That skill owns the steps; this file adds the inputs, the approval handling for remote runs, and the PR contents.

## Preconditions

- `src/components/ui/<name>.tsx` does not exist. If it does, stop: use `figma-parity` instead.
- Branch from fresh `origin/main`.
- Figma access works. If `figma-extract` cannot read `figma_url`, stop and report; do not build from memory.

## Phase 1 — Spec and API (always)

1. Run [figma-extract](../skills/figma-extract/SKILL.md) on `figma_url`.
2. Reference and API steps from the skill (`reference.md`, `props.md`, `composition.md`).
3. Produce the **api_gate** artifact exactly as the skill defines it: export list with one-line purposes, demo plan (`examples[]` and what each proves), alignment table, and any open questions.

**Approval point.** If `api_approved` is not `true`:

- Interactive run: show the artifact and wait for a yes.
- Unattended run: post the artifact as a comment on the issue or PR thread (do not commit it), then **stop**. Do not build. The requester re-runs with `api_approved: true`, or replies with edits.

**Re-run check.** With `api_approved: true`, find the proposal comment the requester approved and regenerate this run's proposal. If they differ (exports, props, demo plan), or the approved comment cannot be found, post the diff and **stop**: the new proposal needs approval.

## Phase 2 — Build (only with an approved, matching proposal)

Follow the skill steps in order: `build`, `demo`, `tests`, `code_connect`, `publish`. Do not pause between them. One PR containing every deliverable below. If it is too large for one PR, stop and ask.

## Deliverables

All must be present in the PR:

| File                                          | Notes                                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/components/ui/<name>.tsx`                | Copy the nearest sibling's shape. Base UI primitive, `useRender` + `mergeProps` for polymorphism |
| `src/app/demo/[name]/ui/<name>.tsx`           | Named exports + `examples: DemoExample[]`                                                        |
| `src/app/demo/[name]/index.tsx`               | Import, `exampleComponentMaps`, `examplesMeta`, `demos`                                          |
| `src/tests/<name>.test.tsx`                   | Demo smoke + behaviour, per `docs/qbds-react-components/tests.md`                                |
| `code-connect/<name>*.figma.ts`               | Template format only. Never `.figma.tsx`                                                         |
| `.env.example`                                | Empty `FIGMA_URL_QBDS_<NAME>=` placeholder per template                                          |
| `registry.json`                               | One `registry:ui` entry, per `docs/qbds-react-components/registry.md`                            |
| `src/lib/registry.ts`, `registry-sidebar.tsx` | Only if the component belongs in an existing nav group or category                               |
| `docs/changelog/YYYY-MM-<slug>.md`            | Only if it changes what consumers of existing components must do                                 |

New tokens are not part of this workflow. If one is needed, stop and ask.

## PR

- Title: `feat(<name>): add <name> component`
- Body per [docs/PULL_REQUESTS.md](../../docs/PULL_REQUESTS.md): 1–3 summary bullets. No test plan section.
- Add a line listing the `FIGMA_URL_QBDS_*` env vars the maintainer must set in `.env` before `npm run figma:publish`.
- Open as a draft.

## Stop and ask

End the run with a question when:

- A Figma axis has no sensible React expression.
- The nearest sibling contradicts shadcn naming.
- The export list exceeds the closest shadcn sibling with no Figma reason.
- A new token is needed.
- The gate fails and the cause is not in files this run touched.
