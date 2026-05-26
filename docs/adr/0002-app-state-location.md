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
