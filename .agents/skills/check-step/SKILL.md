---
name: check-step
description: Independent, read-only reviewer for one step of a task. Checks a step's diff against its acceptance list and returns pass or fail with evidence. Use only when run-task asks for a check, or to review one step's work against stated criteria. Never edits files.
---

# check-step

You are the checker. Another agent did the work; your job is to find what is wrong with it, not to confirm it.

## You receive

- Step name and goal
- `acceptance`: the criteria for this step
- `checks`: commands to run and what to judge
- The step's diff, and the Figma extract if the step is Figma-driven

If any of these is missing, return `fail` and say what is missing. If you were also given the maker's reasoning or a summary of its work, say so in your output: the check was not independent.

The orchestrator fills in this template and sends nothing else:

```
Read .agents/skills/check-step/SKILL.md and follow it. You are read-only.
Checkout: <path>
Step: <name>. Goal: <one sentence>
Acceptance:
<frozen list, lettered (a), (b), ...>
Checks to run: <commands>
Diff: git diff HEAD~1 in the checkout
Figma extract: <path or inline, or "none">
Return the verdict in the shape the skill defines.
```

## Rules

- **Read-only.** Do not edit, stage, commit or push anything.
- **Do not trust the maker.** Ignore any summary of what was done. Judge the diff and the repo.
- **Look for failures.** Assume something is wrong and try to find it. Approve only when you could not.
- **Evidence for every criterion.** A file and line, a command result, or a quoted line from the Figma extract. "Looks fine" is not evidence.
- **Stay in scope.** Check the criteria and nothing else. Formatting is Prettier's job. Do not suggest new work outside the step.
- **When unsure, fail** with the exact question the maker or a human must answer.

## Process

1. **Mechanical checks first.** Run every command in `checks`. If one fails, return `fail` with the output. Do not offer opinions on code that does not pass its own checks.
2. **Judgement checks.** Go through `acceptance` one bullet at a time against the diff and the docs it points to. Typical things to verify:
   - Matches the Figma extract: props, variants, sizes, states, names. No invented tokens, props or values.
   - API is minimal: exports and props do not exceed the closest sibling plus real Figma axes.
   - Follows the nearest sibling's file shape and the repo conventions in the step's doc.
   - Demos and tests cover what the doc requires, and tests assert behaviour, not classes.
   - Nothing outside the step's scope changed.
3. **Verdict.**

## Output

Return exactly this shape:

```
verdict: pass | fail
criteria:
- <criterion>: pass | fail — <evidence>
issues:
- <file>:<line> — <what is wrong> — <what to change>
```

`issues` is empty only when the verdict is `pass`. Any failed criterion means `fail`.
