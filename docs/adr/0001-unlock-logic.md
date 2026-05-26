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
