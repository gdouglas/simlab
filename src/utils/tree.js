export const COL_W = 176;
export const ROW_H = 148;
export const NODE_W = 148;
export const NODE_H = 88;

export const nodeCenter = (pos) => ({
  x: pos.col * COL_W + COL_W / 2,
  y: pos.row * ROW_H + ROW_H / 2,
});

export function nodeStatus(node, completed) {
  if (completed[node.id]) {
    const outcome = completed[node.id];
    if (node.isDeadEnd) return "deadEnd";
    if (outcome.fit === "poor") return "failed";
    return outcome.fit === "strong" ? "strong" : "partial";
  }
  if ((node.requires || []).length === 0) return "available";
  // Availability is driven by what prior outcomes explicitly unlocked,
  // not just whether prerequisites were completed by any method.
  const unlockedIds = new Set(
    Object.values(completed).flatMap(o => o.unlocks || [])
  );
  return unlockedIds.has(node.id) ? "available" : "locked";
}

// Returns how much of a locked node the player can see.
// "placeholder" — no staff covers this layer, node existence is unknown
// "titled"      — staff hired for this layer, title visible, consultation available
// "consulted"   — consultation purchased, question + method hint visible
// "full"        — node is available or completed, full card shown
export function nodeRevealLevel(node, completed, team, consultations) {
  const s = nodeStatus(node, completed);
  if (s !== "locked") return "full";
  const hasCoveringStaff = team.some(m => m.hired && m.revealLayer === node.layer);
  if (!hasCoveringStaff) return "placeholder";
  if (consultations && consultations[node.id]) return "consulted";
  return "titled";
}

export function methodAvailable(methodId, team, METHODS) {
  const spec = METHODS[methodId]?.specialty;
  return team.some(m => m.hired && m.specialty === spec);
}
