# Game Design Log

Append-only record of design and content decisions for the Research Lab Sim.
Each entry carries tags for grep-based lookup: `grep "\[unlock-logic\]" docs/GAME_DESIGN_LOG.md`
**Rules:** Never edit or delete past entries. New information gets a new entry. Dates are YYYY-MM-DD (session end date).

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
