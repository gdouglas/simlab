const SEASON_NAMES = ["Fall", "Winter", "Spring", "Summer"];
const START_YEAR = 2024;

export function elapsedSeasons(timeRemaining, mandateSeasons) {
  return mandateSeasons - timeRemaining;
}

export function calendarLabel(timeRemaining, mandateSeasons) {
  const elapsed = elapsedSeasons(timeRemaining, mandateSeasons);
  const idx = elapsed % 4;
  const yearOffset = Math.floor(elapsed / 4);
  // Winter / Spring / Summer fall in the next calendar year relative to the preceding Fall
  const extraYear = idx >= 1 ? 1 : 0;
  return `${SEASON_NAMES[idx]} ${START_YEAR + yearOffset + extraYear}`;
}

export function seasonUrgency(timeRemaining) {
  if (timeRemaining <= 2) return "critical";
  if (timeRemaining <= 4) return "warning";
  return "normal";
}
