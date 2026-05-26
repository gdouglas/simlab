# Research Lab Sim — CLAUDE.md

## Project Overview

**The Research Lab** is an educational simulation game built in React + Vite. Players direct a university research lab, choosing lines of inquiry and selecting research methods to investigate them. The game teaches *research methodology literacy* — specifically that research design must match the type of question being asked.

---

## Quick Start

```bash
npm run dev      # dev server at localhost:5173
npm run build    # produces dist/index.html (self-contained single HTML file)
npm run preview  # preview the production build locally
```

`vite-plugin-singlefile` inlines all JS and CSS into one `dist/index.html`. No server required to run the built file.

---

## Development Workflow

### Before starting work on any feature
Read `docs/GAME_DESIGN_LOG.md` for design context — especially entries tagged with
the area you're touching. Check `docs/adr/` for architectural decisions relevant to
the code you're changing.

### After shipping
Run `/document-work` before closing the session. This dispatches two subagents that
update the game design log and evaluate whether an ADR is needed. **Do not skip this
step** — the logs are the institutional memory of the project.

---

## Educational Design

### Core Thesis
Students learn research methods as taxonomy but not *why* certain methods suit certain questions. This game makes method-question misalignment visceral: choosing a survey to explore an unstudied phenomenon doesn't just score "wrong" — the study gets torn apart at a conference, rep drops, and follow-up research paths close permanently.

### SRL Framework (Zimmerman)

| Phase | Mechanic |
|---|---|
| **Goal-setting** | Choose domain and line of inquiry |
| **Strategy selection** | Choose method with visible cost/time trade-offs |
| **Self-evaluation** | Post-study debrief explains *why* the method produced that outcome |

The debrief is the educational payload. It always explains the methodological reasoning, not just the score.

### The Epistemic Pyramid

```
EXPLORE    → "What is this phenomenon?"        (qualitative methods)
DESCRIBE   → "How common? Who is affected?"    (surveys, cohort studies)
TEST       → "Does X cause Y?"                 (RCTs, quasi-experiments)
SYNTHESIZE → "What does all the evidence say?" (systematic reviews, meta-analysis)
```

**Critical invariant**: Nodes unlock based on what prior outcomes *explicitly* list in their `unlocks` array — not simply whether a prerequisite was completed. A poor-fit method may produce `unlocks: []`, permanently closing downstream research paths. This is the central game mechanic.

---

## Architecture

### File Structure

```
src/
  App.jsx                       — all game state, all event handlers, top-level orchestration
  main.jsx                      — React entry point
  index.css                     — all styles (dark academic terminal theme)
  components/
    DomainSelect.jsx             — domain selection screen
    HUD.jsx                     — resource/rep/time strip across top
    TreeCanvas.jsx              — SVG-backed node tree; tiered node visibility
    StudyModal.jsx              — method pick → 2s running animation → results + debrief
    TeamModal.jsx               — hire team members
    InsightsModal.jsx           — collected methodological insight cards
    GrantModal.jsx              — grant applications with cooldown/rep tracking
    ExtensionModal.jsx          — time extension offer (phase 1 of time escalation)
    PathCollapsedModal.jsx      — forced choice when no nodes remain available
    ConsultModal.jsx            — staff consultation purchase ($15K + 1 season)
    GameComplete.jsx            — all end states (1 win + 5 failure types)
  data/
    methods.js                  — METHODS map (11 research method definitions)
    layers.js                   — LAYER map (explore / describe / test / synthesize)
    team.js                     — TEAM_INIT (4 members; Dr. Yuen + Dr. Patel pre-hired)
    grants.js                   — GRANTS array + GRANT_INIT
    domains/
      index.js                  — DOMAIN_DATA map + ALL_DOMAINS list
      mentalHealth.js           — Mental Health domain (7 nodes, fully implemented)
  utils/
    tree.js                     — nodeStatus, nodeRevealLevel, nodeCenter, methodAvailable
    calendar.js                 — elapsedSeasons, calendarLabel, seasonUrgency
index.html                      — Google Fonts <link> tags live here (not in CSS)
vite.config.js                  — viteSingleFile plugin config
```

**No custom hooks, no state manager.** All state lives in `App.jsx`. A `useGameState.js` was planned but never implemented — keep state in App.

---

## Key Data Structures

### Method
```js
METHODS[methodId] = {
  name: string,
  icon: string,          // emoji
  cost: number,          // $K consumed
  time: number,          // seasons consumed
  pts: number,           // participant count (0 for synthesis methods)
  specialty: string,     // "qualitative" | "quantitative" | "clinical" | "synthesis"
  blurb: string,
  strength: string,
  limit: string,
}
```

### Node
```js
{
  id: string,
  title: string,
  question: string,
  layer: "explore" | "describe" | "test" | "synthesize",
  requires: string[],         // parent IDs — used for TREE EDGES ONLY, not unlock logic
  pos: { col: number, row: number },
  isDeadEnd?: boolean,
  isCapstone?: boolean,
  outcomes: {
    [methodId]: {
      fit: "strong" | "partial" | "poor",
      rep: number,            // reputation delta (can be negative)
      title: string,
      result: string,
      debrief: string,        // the educational payload — always explains the why
      insight: { title: string, body: string } | null,
      unlocks: string[],      // node IDs this outcome opens — THE authoritative unlock list
    }
  }
}
```

> **`outcome.unlocks` is the sole source of truth for what becomes available.**
> `node.requires` is used only to draw tree edges. `requiresEither` is vestigial and ignored by the unlock logic — do not use it in new domains.

### Domain
```js
{
  id: string,
  name: string,
  icon: string,
  tagline: string,
  intro: string,          // shown in the in-game banner
  nodes: Node[],
  gridCols: number,
  gridRows: number,
  mandateSeasons: number, // starting time budget for this domain
}
```

`ALL_DOMAINS` entries additionally carry `unlockRep` and `mandateSeasons` for the domain select screen.

### Team Member
```js
{
  id: string,
  name: string,
  role: string,
  icon: string,
  specialty: "qualitative" | "quantitative" | "clinical" | "synthesis",
  revealLayer: "explore" | "describe" | "test" | "synthesize",
  hired: boolean,
  cost?: number,   // absent for pre-hired members
}
```

`revealLayer` determines which locked nodes show their title (vs. `???`). Hiring a specialist does two things: unlocks their method specialty for use *and* reveals locked node titles in their layer.

### Grant
```js
{
  id: string,
  name: string,
  icon: string,
  amount: number,          // $K added to funding
  repReq: number,          // minimum rep to apply
  repCost: number,         // rep deducted on apply (0 for standard grants)
  cooldownSeasons: number,
  timeCost: number,        // seasons consumed to apply
  flavor: string,
}
```

### Game State (App.jsx)
```js
screen: "domain-select" | "playing"
domainId: string | null
resources: { funding: number, time: number }
rep: number
completed: { [nodeId]: { ...outcome, nodeId, method, methodName, methodIcon } }
team: TeamMember[]
insights: InsightCard[]
activeNode: node | null
gameFailed: null | "reputation" | "mandate" | "funding" | "abandoned" | "published_partial"
gameComplete: boolean
grantLastUsed: { [grantId]: number }  // elapsedSeasons value when last applied
timeExtended: boolean
showExtensionModal: boolean
showPathCollapsed: boolean
consultingNode: node | null
consultations: { [nodeId]: staffMemberId }
```

**Persistence across domains**: `rep`, `resources.funding`, `team`, and `grantLastUsed` are NOT reset when returning to the domain select screen or starting a new domain. Only `completed`, `consultations`, and `resources.time` reset. This is intentional — the lab persists, only the line of inquiry changes.

---

## Core Systems

### Node Visibility (tiered)

`nodeRevealLevel(node, completed, team, consultations)` → `"placeholder" | "titled" | "consulted" | "full"`

| Level | Condition | Card shows |
|---|---|---|
| `"placeholder"` | No staff hired for this layer | `???` + layer label, 35% opacity, not clickable |
| `"titled"` | Staff hired for this layer | Title + `UPCOMING · CONSULT →`, clickable → ConsultModal |
| `"consulted"` | $15K + 1 season paid | Title + method category hint from staff |
| `"full"` | Node available or completed | Full card, clickable to study |

Staff → layer mapping: Dr. Yuen → explore · Dr. Patel → describe · Dr. Okonkwo → test · Dr. Novak → synthesize.

Tree edges to placeholder nodes are hidden. Edges to titled/consulted nodes are shown as dashed lines.

### Unlock Logic

`nodeStatus(node, completed)` builds `unlockedIds = new Set(Object.values(completed).flatMap(o => o.unlocks))`. A node is `"available"` if its ID appears in that set (or if `node.requires` is empty).

### Time & Mandate Escalation

Three phases, triggered in order when `resources.time` hits 0:

1. **Extension offer** (first expiry, `timeExtended === false`): `ExtensionModal` — accept costs −15 rep, adds 5 seasons, activates 2× study costs (`costMultiplier = 2`)
2. **Overtime** (extension active): HUD shows `⚠ OVERTIME`, StudyModal shows doubled costs in red
3. **Mandate lapse** (expiry after extension): `gameFailed = "mandate"`

### Academic Calendar

`calendarLabel(timeRemaining, mandateSeasons)` maps elapsed seasons → `"Fall 2024"`, `"Winter 2025"`, etc. Urgency thresholds: warning ≤ 4 seasons, critical ≤ 2.

### Failure States

| `gameFailed` | Trigger | Screen |
|---|---|---|
| `"reputation"` | Rep hits 0 after a study | Lab Shuttered |
| `"mandate"` | Time hits 0 after extension was used | Mandate Lapsed |
| `"funding"` | Funding < $10K and no grants available | Lab Insolvent |
| `"abandoned"` | Player chose Abandon in PathCollapsedModal (−20 rep) | Research Abandoned |
| `"published_partial"` | Player chose Publish Partial in PathCollapsedModal (−5 rep) | Partial Publication |

`PathCollapsedModal` fires when a study completes and no domain nodes remain available.

### Grant Cooldowns

`grantLastUsed[id]` stores the `elapsedSeasons` value when the grant was last applied. Cooldown check: `(currentElapsed - lastUsed) >= grant.cooldownSeasons`.

The "BrainRush® 'Clinically Backed' Deal" (`id: "sponsorship"`) is the emergency last-resort grant: `repReq: 0`, `cooldownSeasons: 2`, `repCost: 12`. Its 2-season cooldown means a recently-used emergency grant can still trigger a funding failure — intentional pressure.

### Staff Consultation

Cost constants are exported from `ConsultModal.jsx` as `CONSULT_COST = 15` and `CONSULT_TIME = 1`. Import them in `App.jsx`. A consultation records `consultations[nodeId] = staffMember.id` and is displayed as a method category hint on the node card.

---

## Visual Design

Dark academic terminal aesthetic — late-night research lab.

- **Background**: `#090C14`
- **Cards**: `#0E1420` / `#131B2A`
- **Fonts**: JetBrains Mono (labels, UI) + DM Serif Display (narrative text, titles) — loaded as `<link>` tags in `index.html`
- **Layer accent colors**: Explore `#D4943A` · Describe `#2AACAC` · Test `#9B6FD4` · Synthesize `#3AB87A`
- **Tree constants**: `COL_W = 176`, `ROW_H = 148`, `NODE_W = 148`, `NODE_H = 88`

### Node Status → Display

| `nodeStatus()` | Border | Badge text |
|---|---|---|
| `"available"` | Layer color, layer bg fill | — |
| `"strong"` | Layer color | `✓ DONE` |
| `"partial"` | Layer dim color | `~ DONE` |
| `"failed"` | `#554` olive | `✗ POOR FIT` |
| `"deadEnd"` | `var(--danger)` red | `✗ DEAD END` |

---

## Mental Health Domain (fully implemented)

```
              [mh1: Inside the Experience]           ← EXPLORE
             /                             \
 [mh2: Scale of Problem]       [mh3: Risk Factors]   ← DESCRIBE
            |                   /              \
 [mh4: Mindfulness RCT]  [mh5: Policy Eval]  [mh6: Cortisol ☠]  ← TEST
             \               /
         [mh7: Definitive Review]                    ← SYNTHESIZE (capstone)
```

- **mh1**: Poor-fit methods (survey, RCT) produce `unlocks: []` — the player is immediately at a dead end with no follow-up paths
- **mh3**: Only strong/partial methods unlock mh6; a poor survey only unlocks mh5
- **mh6**: Deliberate dead end — always produces `unlocks: []`. Teaches that null results are valid science
- **mh7**: Available if `"mh7"` appears in any completed outcome's `unlocks`. Requires a reasonable method on mh4 or mh5 — poor fits on both lock out the capstone
- **Starting resources**: $120K · 14 seasons · Dr. Yuen + Dr. Patel pre-hired

---

## Stub Domains

| Domain | ID | Unlock Rep | Mandate | Tagline |
|---|---|---|---|---|
| Environmental Health | `envHealth` | 80 | 16 seasons | Industrial Exposure |
| Education Research | `education` | 130 | 12 seasons | Active Learning |
| Clinical Medicine | `clinical` | 200 | 20 seasons | Chronic Pain Trial |

Domain cards render on the select screen but are click-locked until rep threshold is met and data is implemented.

---

## How to Extend

### Add a new domain
1. Create `src/data/domains/myDomain.js` — export a domain object following the structure above
2. Each node needs 3–5 method outcomes; `unlocks` arrays are the primary design instrument — different methods should open meaningfully different paths
3. Import the domain in `index.js`; add to both `DOMAIN_DATA` and `ALL_DOMAINS` (include `mandateSeasons` and `unlockRep` on the `ALL_DOMAINS` entry)

### Add a new grant
Add an entry to the `GRANTS` array in `grants.js`. Set `repCost: 0` for standard grants. `GRANT_INIT` is auto-generated from the array via `Object.fromEntries`.

### Add a new team member
Add an entry to `TEAM_INIT` in `team.js`. Set `revealLayer` to the layer this specialist reveals. Omit `cost` for pre-hired members.

### Add a new failure state
1. Add the string literal to `gameFailed` type usage in `App.jsx`
2. Add a config entry to `FAILURE_CONFIG` in `GameComplete.jsx`
3. Set `gameFailed` in the appropriate handler

---

## Known Gaps & Next Steps

### High Priority

1. **Implement stub domains** — Environmental Health, Education Research, Clinical Medicine. Each needs 7–10 nodes with the four-layer structure. Design the `unlocks` arrays so method choice meaningfully shapes which paths open. Suggested central lessons: Environmental Health → cohort/case-control for exposure reasoning; Clinical Medicine → RCT ethics and quasi-experimental fallbacks; Education → mixed-methods and the limits of standardized testing.

2. **localStorage persistence** — all state is in-memory. A page refresh loses everything. Serialize and restore the relevant App state keys on mount.

3. **Null result achievement** — completing mh6 with the correct method (cohort study) should unlock a special "Courage to Publish the Null" badge/insight. Currently it marks as dead end without acknowledgment.

### Medium Priority

4. **Mobile layout** — TreeCanvas requires horizontal scroll on small screens. A collapsible list view as an alternative on narrow viewports.

5. **Method tooltip on hover (disabled)** — disabled method cards in StudyModal show a badge but don't explain exactly which team member to hire or what it costs. A hover tooltip would close this loop.

6. **Replication mechanic** — a random "peer review challenge" firing after publication would model the replication crisis. Requires replaying a past study with a different method.

### Low Priority

7. **Sound design** — cues for study completion, insight unlock, dead end discovery.

8. **Lab Journal** — running narrative log of all completed studies.

9. **Variable run animation** — the study running animation is a fixed 2 seconds. Varying it by `m.time` would reinforce that longitudinal studies are slower.

---

## Development Notes

- **`requiresEither`** on node definitions is vestigial. The unlock logic does not use it. Do not add it to new nodes.
- **`outcome.unlocks` drives everything.** When designing new nodes, spend design energy on which methods open which paths — that is the game.
- **`costMultiplier`** (overtime 2× penalty) is computed in `App.jsx` and passed to `StudyModal`. The actual resource deduction uses it: `m.cost * costMultiplier`. Do not forget this if adding new cost-deduction paths.
- **Calendar math** requires `mandateSeasons` as a parameter — `elapsedSeasons(timeRemaining, mandateSeasons)`. Do not use a hardcoded constant; always pass from the domain object.
- **No TypeScript** — intentional for now. Add when domains are built out and the data structures stabilize.
