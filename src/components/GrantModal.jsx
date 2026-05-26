import { GRANTS } from '../data/grants.js';
import { elapsedSeasons, calendarLabel } from '../utils/calendar.js';

export default function GrantModal({ rep, resources, grantLastUsed, mandateSeasons = 14, onApply, onClose }) {
  const currentElapsed = elapsedSeasons(resources.time, mandateSeasons);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>GRANT OFFICE</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20, lineHeight: 1.6 }}>
          Secure external funding to keep your lab running. Larger grants have application overhead and competitive cycles.
        </div>

        {GRANTS.map(grant => {
          const lastUsed = grantLastUsed[grant.id];
          const seasonsElapsedSinceLast = currentElapsed - lastUsed;
          const onCooldown = seasonsElapsedSinceLast < grant.cooldownSeasons;
          const cooldownRemaining = grant.cooldownSeasons - seasonsElapsedSinceLast;
          const repLocked = rep < grant.repReq;
          const unavailable = onCooldown || repLocked;
          const nextAvailableLabel = onCooldown
            ? calendarLabel(resources.time - cooldownRemaining, mandateSeasons)
            : null;

          return (
            <div key={grant.id} style={{
              background: "var(--card2)",
              border: `1px solid ${unavailable ? "var(--border)" : grant.repCost > 0 ? "var(--warn)" : "var(--border2)"}`,
              borderRadius: 6,
              padding: "14px 16px",
              marginBottom: 10,
              opacity: unavailable ? 0.55 : 1,
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ fontSize: 22, flexShrink: 0 }}>{grant.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{grant.name}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--synth)" }}>+${grant.amount}K</span>
                    {grant.timeCost > 0 && (
                      <span style={{ fontSize: 12, color: "var(--muted)" }}>· {grant.timeCost} season to apply</span>
                    )}
                    {grant.repCost > 0 && (
                      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--warn)" }}>· −{grant.repCost} rep</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5, marginBottom: 8 }}>
                    {grant.flavor}
                  </div>

                  {repLocked && (
                    <div style={{ fontSize: 12, color: "var(--danger)", fontWeight: 600 }}>
                      🔒 Requires Rep ≥ {grant.repReq} (current: {rep})
                    </div>
                  )}
                  {onCooldown && !repLocked && (
                    <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
                      Next round opens: {nextAvailableLabel} ({cooldownRemaining} season{cooldownRemaining !== 1 ? "s" : ""})
                    </div>
                  )}
                </div>

                {!unavailable && (
                  <button className="run-btn" style={{ fontSize: 13, padding: "8px 16px", flexShrink: 0 }}
                    onClick={() => onApply(grant)}>
                    Apply →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
