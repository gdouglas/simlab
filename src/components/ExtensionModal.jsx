const EXTENSION_REP_COST = 15;
const EXTENSION_SEASONS = 5;

export default function ExtensionModal({ rep, completedCount, onDecide }) {
  const canExtend = rep >= EXTENSION_REP_COST;

  return (
    <div className="overlay" style={{ alignItems: "center" }}>
      <div className="modal" style={{
        borderRadius: 12,
        maxWidth: 480,
        borderTop: "3px solid var(--danger)",
      }}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>📋</div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".15em", color: "var(--danger)", marginBottom: 6 }}>
          GRANT PERIOD ENDING
        </div>
        <div className="serif" style={{ fontSize: 22, marginBottom: 16, color: "var(--text)" }}>
          Mandate Under Review
        </div>
        <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.7, marginBottom: 20, borderLeft: "2px solid var(--border2)", paddingLeft: 14 }}>
          Your initial funding mandate has expired. The committee has reviewed your progress
          ({completedCount} {completedCount === 1 ? "study" : "studies"} completed) and is prepared
          to offer a no-cost extension — but your lab's track record will take a credibility hit.
        </div>

        <div style={{ background: "var(--card2)", border: "1px solid var(--border2)", borderRadius: 6, padding: 16, marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", color: "var(--muted)", marginBottom: 10 }}>
            EMERGENCY EXTENSION TERMS
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--synth)" }}>+{EXTENSION_SEASONS}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>seasons granted</div>
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--danger)" }}>−{EXTENSION_REP_COST}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>reputation cost</div>
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--warn)" }}>2×</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>study costs (overhead)</div>
            </div>
          </div>
          {!canExtend && (
            <div style={{ marginTop: 12, fontSize: 13, color: "var(--danger)", fontWeight: 600 }}>
              Insufficient reputation. You need {EXTENSION_REP_COST} rep to qualify (current: {rep}).
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {canExtend && (
            <button className="run-btn" onClick={() => onDecide(true)}>
              Request Extension →
            </button>
          )}
          <button
            onClick={() => onDecide(false)}
            style={{
              background: "none",
              border: "1px solid var(--border2)",
              color: "var(--muted)",
              borderRadius: 5,
              padding: "12px 20px",
              fontSize: 13,
              fontFamily: "inherit",
              cursor: "pointer",
            }}>
            Accept Outcome
          </button>
        </div>
      </div>
    </div>
  );
}
