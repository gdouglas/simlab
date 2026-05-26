const ABANDON_REP_COST = 20;
const PUBLISH_REP_COST = 5;

export default function PathCollapsedModal({ completedCount, insights, onDecide }) {
  return (
    <div className="overlay" style={{ alignItems: "center" }}>
      <div className="modal" style={{
        borderRadius: 12,
        maxWidth: 500,
        borderTop: "3px solid var(--danger)",
      }}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>📭</div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".15em", color: "var(--danger)", marginBottom: 6 }}>
          RESEARCH PATH EXHAUSTED
        </div>
        <div className="serif" style={{ fontSize: 22, marginBottom: 16, color: "var(--text)" }}>
          Line of Inquiry Closed
        </div>
        <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.7, marginBottom: 20, borderLeft: "2px solid var(--border2)", paddingLeft: 14 }}>
          Your methodological choices have foreclosed further investigation.
          The evidence base you built does not support any remaining research questions.
          No additional studies can be initiated.
        </div>

        <div style={{ background: "var(--card2)", border: "1px solid var(--border2)", borderRadius: 6, padding: 14, marginBottom: 20, fontSize: 13, color: "var(--muted)" }}>
          {completedCount} {completedCount === 1 ? "study" : "studies"} completed
          {insights.length > 0 && ` · ${insights.length} ${insights.length === 1 ? "insight" : "insights"} collected`}
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", color: "var(--muted)", marginBottom: 12 }}>
          HOW DO YOU CLOSE THE LAB?
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <div style={{
            flex: 1,
            background: "var(--card2)",
            border: "1px solid var(--border2)",
            borderRadius: 6,
            padding: 14,
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--danger)", marginBottom: 4 }}>
              −{ABANDON_REP_COST}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Abandon</div>
            <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5, marginBottom: 12 }}>
              Walk away. No output, no citation. The grant committee will remember.
            </div>
            <button
              onClick={() => onDecide("abandon")}
              style={{
                width: "100%",
                background: "none",
                border: "1px solid var(--danger)",
                color: "var(--danger)",
                borderRadius: 5,
                padding: "10px 16px",
                fontSize: 13,
                fontFamily: "inherit",
                cursor: "pointer",
              }}>
              Abandon Research
            </button>
          </div>

          <div style={{
            flex: 1,
            background: "var(--card2)",
            border: "1px solid var(--border2)",
            borderRadius: 6,
            padding: 14,
          }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--warn)", marginBottom: 4 }}>
              −{PUBLISH_REP_COST}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Publish Partial Findings</div>
            <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5, marginBottom: 12 }}>
              Submit what you have. Reviewers will note the gaps. Something is better than nothing.
            </div>
            <button className="run-btn" style={{ width: "100%", fontSize: 13, padding: "10px 16px" }}
              onClick={() => onDecide("publish")}>
              Publish & Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
