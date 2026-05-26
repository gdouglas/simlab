# Design & ADR Logging System

**Date:** 2026-05-26
**Status:** Approved

## Overview

Two complementary logs that get populated and reviewed as part of every development session on the Research Lab Sim. A slash command (`/document-work`) dispatches subagents to write them after shipping. CLAUDE.md instructs Claude to read them before starting work.

---

## File Structure

```
docs/
  GAME_DESIGN_LOG.md          — append-only, tagged design entries
  adr/
    0001-unlock-logic.md       — seed ADR: outcome.unlocks as sole unlock source
    0002-app-state-location.md — seed ADR: state in App.jsx, no useGameState hook

.claude/
  commands/
    document-work.md           — slash command definition
```

---

## Game Design Log

**Location:** `docs/GAME_DESIGN_LOG.md`

**Invariants:**
- Append-only. Entries are never edited or removed — only new entries added.
- Every entry has tags for grep-ability.
- Log subagent always writes an entry when `/document-work` is invoked, even for small changes.

**Entry format:**

```markdown
## YYYY-MM-DD — <short description of what was built or decided>
**Tags:** [tag1] [tag2] [tag3]

### What shipped
One paragraph. What was built or changed.

### Design decisions
- **Decision name**: Rationale. Why this, not alternatives.

### Content rationale
(Omit section if no content changes.) Why specific values, node structures, rep thresholds, or method choices were made.
```

**Tag vocabulary:**

| Category | Tags |
|---|---|
| Domains | `[domain:mental-health]` `[domain:env-health]` `[domain:education]` `[domain:clinical]` |
| Mechanics | `[unlock-logic]` `[rep-system]` `[time-pressure]` `[team-hiring]` `[grants]` `[dead-end]` |
| Content | `[content]` `[balance]` `[methods]` `[outcomes]` `[debrief]` |
| Tech | `[ui]` `[data-model]` `[infrastructure]` `[testing]` |

---

## ADR Log

**Location:** `docs/adr/`

**Format:** MADR (Markdown Architectural Decision Records). Each file is numbered and named `NNNN-short-title.md`.

**ADR is warranted when:**
- A data structure shape was chosen over a considered alternative
- A game mechanic rule was established or changed
- An architectural boundary was drawn (component split, state location, etc.)
- A tradeoff was made that a future session would otherwise re-debate from scratch

**ADR is NOT warranted for:**
- Routine content additions following established domain templates
- Bug fixes
- UI polish that follows existing visual patterns
- Infrastructure additions with no alternatives considered

**Format (MADR):**

```markdown
# NNNN. Title

**Date:** YYYY-MM-DD
**Status:** Accepted | Superseded by [NNNN]

## Context
What situation or problem required a decision.

## Decision
What was decided.

## Consequences
What becomes easier, what becomes harder, what is now a constraint.
```

---

## `/document-work` Slash Command

**Location:** `.claude/commands/document-work.md`

**Invocation:** `/document-work` — run after shipping any feature, domain, mechanic change, or significant UI change.

**Behavior when invoked:**

1. Run `git log --oneline -10` to identify recent commits, then `git diff <hash-before-session>..HEAD` to capture all changes since the last documentation entry
2. Read `docs/GAME_DESIGN_LOG.md` tail (last 3 entries) for context
3. Read `docs/adr/` file list to avoid duplicate ADRs
4. Dispatch two subagents **in parallel**:

**Subagent A — Log writer:**
- Always runs
- Writes one tagged entry to `docs/GAME_DESIGN_LOG.md`
- Commits with message: `docs: design log entry — <short description>`

**Subagent B — ADR evaluator:**
- Reads the diff and existing ADR list
- Decides whether an ADR is warranted (criteria above)
- If yes: drafts the ADR file, commits with `docs: adr NNNN — <title>`
- If no: exits without writing anything

Both subagents commit independently. Neither blocks the other.

---

## CLAUDE.md Workflow Integration

Add a `## Development Workflow` section to `CLAUDE.md`:

```markdown
## Development Workflow

### Before starting work on any feature
Read `docs/GAME_DESIGN_LOG.md` for design context on prior decisions.
Check `docs/adr/` for architectural decisions relevant to the area you're touching.

### After shipping
Run `/document-work` before closing the session.
This dispatches subagents to update the game design log and evaluate whether an ADR is needed.
Do not skip this step — the logs are the institutional memory of the project.
```

---

## Seed ADRs

Two ADRs capturing decisions already made:

**ADR 0001 — Unlock logic via `outcome.unlocks`**
The unlock system uses `outcome.unlocks[]` as the sole source of truth for which nodes become available after a study. `node.requires[]` is used only for drawing tree edges. This means a poor-fit method can produce `unlocks: []`, permanently closing downstream paths — the central game mechanic. `requiresEither` is vestigial and ignored.

**ADR 0002 — Game state in `App.jsx`**
All game state lives in `App.jsx` as `useState` hooks. A `useGameState.js` custom hook was planned but not implemented. State stays in `App.jsx` until there is a concrete maintainability reason to extract it — not on principle.

---

## Out of Scope

- Automated hooks (session `stop` hook triggering docs) — rejected in favour of explicit invocation
- Topic-organized design files per mechanic — rejected in favour of tagged flat log
- Visual diff / screenshot comparison in ADRs — future consideration only
