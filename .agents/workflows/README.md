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
approval: api_gate
branch: feat/<name>
pr_title: 'feat(<name>): ...'
gate: npm run verify
---
```

| Field      | Meaning                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `skill`    | Skill under `.agents/skills/` that does the work. Always named explicitly; do not rely on auto-trigger |
| `inputs`   | What the requester must supply. Stop and ask if a required one is missing                              |
| `needs`    | Capabilities the runner must have. `figma` = Figma MCP access. Without it, stop and say so             |
| `approval` | Skill gate that needs human approval, if any                                                           |
| `branch`   | Branch name pattern                                                                                    |
| `pr_title` | Title pattern. Format rules: [docs/PULL_REQUESTS.md](../../docs/PULL_REQUESTS.md)                      |
| `gate`     | Commands that must pass before the PR is opened                                                        |

## Keep workflows thin

A workflow owns only inputs, preconditions, approval handling and PR metadata. Steps, deliverables and stop conditions belong to the skill; completeness checks belong to scripts (`npm run check:component`); the common gate is `npm run verify`. Link, do not restate.

## Approval points (shared rule)

`approval` names the skill gate where a human must say yes. At that gate:

- Interactive: show the artifact and wait.
- Unattended: post the artifact as a comment on the issue or PR thread (do not commit it), then stop. Never skip an approval.

## Rules for all workflows

- Start from fresh `main`. One PR per run. Open it as a **draft**.
- Never commit Figma URLs. Name the env vars the maintainer must add (see [code-connect](../skills/code-connect/SKILL.md)).
- Never invent tokens, props or Figma values. Missing data is a question.
- Run the `gate` and fix failures. If it cannot pass, say which check fails and why in the PR body.

## Index

| Workflow                          | Use for                                 |
| --------------------------------- | --------------------------------------- |
| [add-component](add-component.md) | A component with no `ui/<name>.tsx` yet |
