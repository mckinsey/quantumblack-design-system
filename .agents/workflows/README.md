# Workflows

A workflow is a task someone can start remotely: **what** to do, with which inputs, and how it ends. The [skill](../skills) it names holds **how**. Any agent runner (Claude Code, Cursor, GitHub Action, local) reads the same file.

## How to run one

Give the agent this prompt, with the inputs filled in:

```
Run .agents/workflows/<name>.md
<input>: <value>
```

Read [AGENTS.md](../../AGENTS.md) first, then the workflow file, then the skill it names.

## File format

```md
---
name: add-component
summary: One line, used in tables and issue forms
skill: create-qbds-component
inputs:
  - name: figma_url
    required: true
    description: ...
needs: [figma]
branch: feat/<name>
pr_title: 'feat(<name>): ...'
gate: npm run lint && npm run typecheck && npm run test:unit && npm run registry:build
---
```

| Field      | Meaning                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `skill`    | Skill under `.agents/skills/` that does the work. Always named explicitly; do not rely on auto-trigger |
| `inputs`   | What the requester must supply. Stop and ask if a required one is missing                              |
| `needs`    | Capabilities the runner must have. `figma` = Figma MCP access. Without it, stop and say so             |
| `branch`   | Branch name pattern                                                                                    |
| `pr_title` | Title pattern. Format rules: [docs/PULL_REQUESTS.md](../../docs/PULL_REQUESTS.md)                      |
| `gate`     | Commands that must pass before the PR is opened                                                        |

## Body sections (every workflow)

1. **Phases** — ordered steps. Mark where a human approves.
2. **Unattended runs** — what to do at an approval point when nobody is attached: post the artifact, stop, wait. Never skip an approval.
3. **Deliverables** — the files the PR must contain.
4. **Stop and ask** — conditions that end the run with a question instead of a guess.

## Rules for all workflows

- Start from fresh `main`. One PR per run. Open it as a **draft**.
- Never commit Figma URLs. Name the env vars the maintainer must add (see [code-connect](../skills/code-connect/SKILL.md)).
- Never invent tokens, props or Figma values. Missing data is a question.
- Run the `gate` and fix failures. If it cannot pass, say which check fails and why in the PR body.

## Index

| Workflow                          | Use for                                 |
| --------------------------------- | --------------------------------------- |
| [add-component](add-component.md) | A component with no `ui/<name>.tsx` yet |
