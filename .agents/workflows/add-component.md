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
    description: 'true once a human approved the API proposal. Default: false'
needs: [figma]
approval: api_gate
branch: feat/<name>
pr_title: 'feat(<name>): add <name> component'
gate: npm run verify && npm run check:component -- <name> && npm run figma:parse
---

# add-component

Run [create-qbds-component](../skills/create-qbds-component/SKILL.md). The skill owns the steps, deliverables and stop conditions. The `gate` above is the exit gate; `check:component` lists anything missing.

## Preconditions

- `src/components/ui/<name>.tsx` does not exist. If it does, stop and use `figma-parity`.
- Branch from fresh `origin/main`.
- `figma-extract` can read `figma_url`. If not, stop and report.

## Approval at api_gate

Run the skill up to `api_gate`, then:

- `api_approved` not `true`, interactive: show the proposal and wait.
- `api_approved` not `true`, unattended: post the proposal as a comment on the issue or PR thread (do not commit it), then **stop**.
- `api_approved: true`: find the proposal the requester approved and compare it with this run's. If exports, props or demo plan differ, or it cannot be found, post the diff and **stop**. Otherwise continue to build.

## PR

- One PR with everything the skill produces. If it is too large, stop and ask.
- List the `FIGMA_URL_QBDS_*` variables the maintainer must set before `npm run figma:publish`.
- Title and body per [docs/PULL_REQUESTS.md](../../docs/PULL_REQUESTS.md). No test plan section. Draft.
