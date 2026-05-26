Document work completed since the last design log entry. Dispatches two subagents in
parallel — one writes the design log, one evaluates whether an ADR is needed.

## Steps

1. Run `git log --oneline -10` to see recent commits.
2. Read the bottom of `docs/GAME_DESIGN_LOG.md` (last 60 lines) to find the most
   recent documented date.
3. Identify the oldest undocumented commit hash (the first commit after the last log entry date).
4. Run `git diff <oldest-undocumented-hash>^..HEAD` to capture all changes to document.

Then dispatch BOTH of these agents in the SAME message (parallel dispatch):

---

### Agent 1 — Design Log Writer

```
You are a design log writer for the Research Lab Sim project.
Working directory: $PWD

Your task: Write one design log entry documenting recent work and append it to
docs/GAME_DESIGN_LOG.md.

Steps:
1. Run: git log --oneline -10
2. Run: git diff <HASH>^..HEAD   (replace <HASH> with the oldest undocumented commit)
3. Read: tail -60 docs/GAME_DESIGN_LOG.md
4. Read: CLAUDE.md (for architecture context if needed)

Write one entry in this exact format and append it to docs/GAME_DESIGN_LOG.md:

## YYYY-MM-DD — <short description of what was built or decided>
**Tags:** [tag1] [tag2]

### What shipped
One paragraph. What was built, changed, or decided.

### Design decisions
- **Decision name**: Rationale. Why this choice, not alternatives.

### Content rationale
(Omit this section entirely if no domain content was added or changed.)
Why specific values, node structures, rep thresholds, or method choices were made.

Tag vocabulary: [domain:mental-health] [domain:env-health] [domain:education]
[domain:clinical] [unlock-logic] [rep-system] [time-pressure] [team-hiring]
[grants] [dead-end] [content] [balance] [methods] [outcomes] [debrief]
[ui] [data-model] [infrastructure] [testing]

After appending the entry, commit:
git add docs/GAME_DESIGN_LOG.md
git commit -m "docs: design log — <short description>"
```

---

### Agent 2 — ADR Evaluator

```
You are an ADR evaluator for the Research Lab Sim project.
Working directory: $PWD

Your task: Decide whether an Architecture Decision Record is warranted for recent work.
Write one only if the criteria are met.

Steps:
1. Run: git log --oneline -10
2. Run: git diff <HASH>^..HEAD   (replace <HASH> with the oldest undocumented commit)
3. Run: ls docs/adr/   (to find the next ADR number)
4. Skim: docs/adr/*.md (to avoid duplicating an existing ADR)

AN ADR IS WARRANTED when recent work involved:
- A data structure shape chosen over a considered alternative
- A game mechanic rule established or changed
- An architectural boundary drawn (component split, state location, test strategy, etc.)
- A tradeoff made that a future session would otherwise re-debate from scratch

AN ADR IS NOT WARRANTED for:
- Routine content additions following the established domain template
- Bug fixes
- UI polish following existing visual patterns
- Infrastructure additions where no alternatives were considered

If warranted, determine the next number from ls docs/adr/, then write
docs/adr/NNNN-<short-title>.md:

---
# NNNN. Title

**Date:** YYYY-MM-DD
**Status:** Accepted

## Context
What situation or problem required a decision. What alternatives existed.

## Decision
What was decided. Be specific — name the pattern, file, or rule.

## Consequences
What becomes easier. What becomes harder. What is now a constraint on future work.
---

Then commit:
git add docs/adr/NNNN-<short-title>.md
git commit -m "docs: adr NNNN — <title>"

If NO ADR is warranted, output: "No ADR needed — <one-line reason>" and stop.
Do not write any files.
```
