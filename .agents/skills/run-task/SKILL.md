---
name: run-task
description: Generic runner for repo tasks. Picks the relevant skills, writes a step plan, and runs each risky step through a maker and an independent checker until it passes. Use for any multi-step task (new component, Figma parity update, Code Connect, token sync, bug fix) and for every remote or unattended run. Triggers — "run this task", an issue or request asking for repo work, or when unsure which skill applies.
---

# run-task

Run a task end to end: plan from skills, do each step, have an independent checker verify it, redo until it passes.

## 1. Inputs

Take them from the request (Figma URL, component name, bug description). If one is missing: ask. Unattended: comment on the issue or PR and stop. Rules for unattended runs: [AGENTS.md — Remote and unattended runs](../../../AGENTS.md#remote-and-unattended-runs).

## 2. Pick skills

Match the task against the table in [AGENTS.md](../../../AGENTS.md#what-are-you-doing). Read each chosen `SKILL.md`. Combine when needed (for example token sync, then parity). If none match, use the generic plan: change → `npm run verify` → review the diff against AGENTS.md.

## 3. Write the plan

Build the plan from the chosen skills' own steps. Do not invent steps. For each step:

| Field        | Content                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------- |
| `step`       | Name from the skill                                                                          |
| `doc`        | The skill or `docs/` file that defines it                                                    |
| `acceptance` | 3–6 checkable bullets taken from that doc. Point to the doc; do not paraphrase it away       |
| `checks`     | Commands that must pass (for example `npm run lint`, `npm run test:unit`) plus what to judge |
| `gate`       | `approval` if the skill requires human approval here (for example `api_gate`), else none     |

Post the plan (comment when unattended, else show it) **before the maker starts**. Keep one log comment and update it after every step.

The `acceptance` list is frozen once posted. If a criterion turns out to be wrong or ambiguous, stop and ask a human to change it; record who changed it and why in the log. Never reword it yourself between rounds.

## 4. Run each step

1. **Approval gates.** Stop at a gate marked `approval` as the skill says.
2. **Maker.** Do the step per its doc. One WIP commit per step (`git commit --no-verify`) so the checker sees only that step's diff. The skipped pre-commit hook runs once in step 5.
3. **Checker, for risky steps.** Spawn a fresh sub-agent that uses [check-step](../check-step/SKILL.md). Send the template from check-step, giving it only: the step name, the `acceptance` list, the `checks`, the diff (`git diff HEAD~1`), and any Figma extract. Do not give it your reasoning or a summary of what you did.
   - Risky = steps that decide API, write component code, demos, tests, Code Connect, tokens, or registry data. Read-only or purely mechanical steps (reference lookup) skip the checker and rely on `verify`.
4. **On `fail`.** Give the issue list to the maker. Fix only those issues, amend the step commit, and re-check with a **new** checker. Maximum 3 rounds. After that, stop and post the open issues for a human. Never loop further and never mark a failing step as passed.
5. **On `pass`.** Log the verdict and move on.

If a runner cannot spawn sub-agents, do the check in a separate pass that starts by re-reading only the acceptance list and the diff. State in the log that the check was not independent.

## 5. Finish

- Run the chosen skills' exit gates plus `npm run verify` and `npm run precommit` (the hook the WIP commits skipped). Fix failures with a normal commit.
- One last checker pass over the whole diff against the original task: does the result do what was asked, and nothing else?
- Open a **draft** PR per [docs/PULL_REQUESTS.md](../../../docs/PULL_REQUESTS.md). Body: 1–3 summary bullets, and the verdict log as a link or short list. No test plan section.

## Rules

- The maker never approves its own work. The checker never edits files.
- Do not skip the checker on a risky step, and do not weaken or reword `acceptance` to make a step pass.
- Anything the skills say to ask about (new token, ambiguous Figma axis) ends the run with a question.
