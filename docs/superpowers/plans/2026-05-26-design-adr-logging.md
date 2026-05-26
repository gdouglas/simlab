# Design & ADR Logging System — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire up a `docs/GAME_DESIGN_LOG.md` + `docs/adr/` logging system with a `/document-work` slash command that dispatches two parallel subagents to document completed work.

**Architecture:** Create the two log files with seed content, then create a `.claude/commands/document-work.md` slash command whose instructions tell Claude to read recent git history and dispatch a log-writer subagent and an ADR-evaluator subagent in parallel. CLAUDE.md gains a Development Workflow section that instructs Claude to read the logs before starting work and invoke `/document-work` after shipping.

**Tech Stack:** Markdown files, Claude Code `.claude/commands/` slash command system, `Agent` tool for subagent dispatch.

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `docs/GAME_DESIGN_LOG.md` | Append-only tagged log of design decisions |
| Create | `docs/adr/0001-unlock-logic.md` | Seed ADR: outcome.unlocks as sole unlock source |
| Create | `docs/adr/0002-app-state-location.md` | Seed ADR: state in App.jsx, no custom hook |
| Create | `.claude/commands/document-work.md` | Slash command: dispatch doc subagents after shipping |
| Modify | `CLAUDE.md` | Add Development Workflow section |

---

## Task 1: Create `docs/GAME_DESIGN_LOG.md` with initial entry

**Files:**
- Create: `docs/GAME_DESIGN_LOG.md`

- [ ] **Step 1: Create the file**

Write the following content exactly to `docs/GAME_DESIGN_LOG.md`:

```markdown
# Game Design Log

Append-only record of design and content decisions for the Research Lab Sim.
Each entry carries tags for grep-based lookup: `grep "\[unlock-logic\]" docs/GAME_DESIGN_LOG.md`

Tag vocabulary: `[domain:mental-health]` `[domain:env-health]` `[domain:education]` `[domain:clinical]`
`[unlock-logic]` `[rep-system]` `[time-pressure]` `[team-hiring]` `[grants]` `[dead-end]`
`[content]` `[balance]` `[methods]` `[outcomes]` `[debrief]`
`[ui]` `[data-model]` `[infrastructure]` `[testing]`

---

## 2026-05-26 — Project infrastructure setup + design/ADR logging system
**Tags:** [infrastructure] [testing]

### What shipped
Initialized git repository, added ESLint (react + hooks plugins, `npm run lint`), added
Playwright with 8 smoke tests and 7 committed design reference screenshots
(`npm run test`, `npm run screenshot`). Set up the design log and ADR logging system
with a `/document-work` slash command.

### Design decisions
- **Screenshots committed to repo**: Design reference screenshots in `e2e/screenshots/`
  are committed so UI changes produce visible git diffs. Regenerate with `npm run screenshot`.
- **ESLint with prop-types off**: The codebase does not use PropTypes; the rule produces
  100+ false-positive errors. Disabled in `eslint.config.mjs`.
- **Smoke tests cover full game loop**: Tests exercise domain select → node click → method
  select → study run → result → tree update. Regression confidence without mocking game state.
- **Logging system uses explicit invocation, not session hooks**: `/document-work` must be
  called after shipping. This keeps documentation intentional rather than generating
  low-signal entries on every session end.
```

- [ ] **Step 2: Verify the file was written**

Run: `wc -l docs/GAME_DESIGN_LOG.md`
Expected: 38 or more lines

- [ ] **Step 3: Commit**

```bash
git add docs/GAME_DESIGN_LOG.md
git commit -m "docs: create game design log with initial entry"
```

---

## Task 2: Create seed ADR 0001 — unlock logic

**Files:**
- Create: `docs/adr/0001-unlock-logic.md`

- [ ] **Step 1: Create the ADR directory and file**

```bash
mkdir -p docs/adr
```

Write the following to `docs/adr/0001-unlock-logic.md`:

```markdown
# 0001. Unlock logic uses outcome.unlocks, not node.requires

**Date:** 2026-05-26
**Status:** Accepted

## Context

Each node in the research tree has a `requires` array listing parent node IDs. An initial
implementation might treat `requires` as the unlock condition: if all parents are completed,
unlock the child. This would make unlock logic automatic and data-free.

However, the game's central mechanic is that method choice has permanent consequences.
Choosing a poor-fit method should be able to close downstream research paths — something
automatic requires-based unlocking cannot express.

## Decision

Each outcome object carries an explicit `unlocks: string[]` array listing the node IDs
that become available when that outcome is achieved. This is the **sole source of truth**
for what gets unlocked.

`node.requires` is retained for drawing tree edges (SVG lines between nodes) but is
not consulted by the unlock logic. `requiresEither` is vestigial from an earlier design
and is ignored — do not use it in new domains.

The unlock check in `nodeStatus()` (`src/utils/tree.js`):

```js
const unlockedIds = new Set(
  Object.values(completed).flatMap(o => o.unlocks || [])
);
return unlockedIds.has(node.id) ? "available" : "locked";
```

## Consequences

- **Easier**: Poor-fit outcomes can set `unlocks: []`, permanently closing paths.
  Strong-fit outcomes can unlock multiple children; partial-fit can unlock fewer.
  The game mechanic works as designed.
- **Harder**: Adding a new domain requires explicitly listing `unlocks` on every outcome.
  Forgetting to populate `unlocks` on a strong-fit outcome is a silent bug — the node
  stays locked even after the parent is completed.
- **Constraint**: Never use `node.requires` to infer availability. Always use
  `outcome.unlocks`. When reviewing domain data, check that every strong/partial outcome
  has the correct `unlocks` array.
```

- [ ] **Step 2: Verify**

Run: `cat docs/adr/0001-unlock-logic.md | head -5`
Expected: first line is `# 0001. Unlock logic uses outcome.unlocks, not node.requires`

- [ ] **Step 3: Commit**

```bash
git add docs/adr/0001-unlock-logic.md
git commit -m "docs: adr 0001 — unlock logic via outcome.unlocks"
```

---

## Task 3: Create seed ADR 0002 — app state location

**Files:**
- Create: `docs/adr/0002-app-state-location.md`

- [ ] **Step 1: Write the file**

Write the following to `docs/adr/0002-app-state-location.md`:

```markdown
# 0002. Game state lives in App.jsx, not in a custom hook

**Date:** 2026-05-26
**Status:** Accepted

## Context

The game has ~15 useState hooks in `App.jsx`. A `useGameState.js` custom hook was
planned in the original architecture to encapsulate state and reducers. Extracting
state into a custom hook is a common React pattern for managing complexity.

## Decision

State stays in `App.jsx` as individual `useState` hooks. `useGameState.js` was not
implemented and should not be created unless there is a concrete, observable
maintainability problem (e.g., App.jsx exceeds ~400 lines and state logic dominates it).

The planned hook was deferred — not rejected. The decision is to not extract
preemptively.

## Consequences

- **Easier**: All state is in one place. Reading `App.jsx` gives a complete picture of
  what can change and when. No abstraction boundary to cross when debugging.
- **Harder**: App.jsx will grow as features are added. If it reaches ~400+ lines with
  state logic mixed with render logic, extraction becomes worthwhile.
- **Constraint**: Do not create `src/hooks/useGameState.js` or equivalent without first
  identifying a specific problem it solves. "It would be cleaner" is not sufficient.
```

- [ ] **Step 2: Verify**

Run: `ls docs/adr/`
Expected: `0001-unlock-logic.md  0002-app-state-location.md`

- [ ] **Step 3: Commit**

```bash
git add docs/adr/0002-app-state-location.md
git commit -m "docs: adr 0002 — app state in App.jsx"
```

---

## Task 4: Create `.claude/commands/document-work.md` slash command

**Files:**
- Create: `.claude/commands/document-work.md`

- [ ] **Step 1: Create the commands directory and file**

```bash
mkdir -p .claude/commands
```

Write the following to `.claude/commands/document-work.md`:

````markdown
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
````

- [ ] **Step 2: Verify the file exists and is readable**

Run: `head -5 .claude/commands/document-work.md`
Expected: first line is `Document work completed since the last design log entry.`

- [ ] **Step 3: Commit**

```bash
git add .claude/commands/document-work.md
git commit -m "feat: add /document-work slash command"
```

---

## Task 5: Add Development Workflow section to CLAUDE.md

**Files:**
- Modify: `CLAUDE.md`

- [ ] **Step 1: Add the section**

Insert the following block into `CLAUDE.md` immediately after the `## Quick Start` section
(after the closing `` ``` `` of the npm commands block and before `## Educational Design`):

```markdown
## Development Workflow

### Before starting work on any feature
Read `docs/GAME_DESIGN_LOG.md` for design context — especially entries tagged with
the area you're touching. Check `docs/adr/` for architectural decisions relevant to
the code you're changing.

### After shipping
Run `/document-work` before closing the session. This dispatches two subagents that
update the game design log and evaluate whether an ADR is needed. **Do not skip this
step** — the logs are the institutional memory of the project.
```

- [ ] **Step 2: Verify the section was inserted**

Run: `grep -n "Development Workflow" CLAUDE.md`
Expected: one match with a line number between 15 and 25

- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add development workflow to CLAUDE.md"
```

---

## Task 6: Smoke test the full system

- [ ] **Step 1: Verify all docs files exist**

Run:
```bash
ls docs/GAME_DESIGN_LOG.md docs/adr/0001-unlock-logic.md docs/adr/0002-app-state-location.md
```
Expected: all three paths printed, no errors

- [ ] **Step 2: Verify the slash command is discoverable**

Run: `ls .claude/commands/`
Expected: `document-work.md`

- [ ] **Step 3: Verify CLAUDE.md has the workflow section**

Run: `grep -A 8 "Development Workflow" CLAUDE.md`
Expected: the Before/After sections with `/document-work` reference

- [ ] **Step 4: Verify the design log is grep-able by tag**

Run: `grep "\[infrastructure\]" docs/GAME_DESIGN_LOG.md`
Expected: the initial entry line with tags

- [ ] **Step 5: Verify ADR list**

Run: `ls -1 docs/adr/`
Expected:
```
0001-unlock-logic.md
0002-app-state-location.md
```

- [ ] **Step 6: Push everything**

```bash
git push
```

---

## Self-Review

**Spec coverage:**
- ✅ `docs/GAME_DESIGN_LOG.md` with append-only tagged entries → Task 1
- ✅ `docs/adr/` with MADR format → Tasks 2–3
- ✅ Seed ADR 0001 (unlock logic) → Task 2
- ✅ Seed ADR 0002 (app state) → Task 3
- ✅ `/document-work` slash command dispatching two parallel subagents → Task 4
- ✅ CLAUDE.md workflow section (before/after) → Task 5
- ✅ Log writer always runs; ADR evaluator runs conditionally → embedded in command file
- ✅ Tag vocabulary documented → Task 1 file header + command file

**Placeholder scan:** No TBD/TODO/placeholder present.

**Consistency check:** `docs/adr/` path used consistently across Tasks 2, 3, 4, and 6.
`GAME_DESIGN_LOG.md` format in Task 1 matches the format strings in the command file (Task 4).
ADR format in Tasks 2–3 matches the template in the command file.
