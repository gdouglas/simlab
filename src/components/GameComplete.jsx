const FAILURE_CONFIG = {
  reputation: {
    icon: "📉",
    heading: "Lab Shuttered",
    subhead: "Reputation Collapsed",
    body: "A string of methodological mismatches eroded the lab's credibility. With reputation at zero, funding bodies declined further applications and the university withdrew its mandate.",
    insightHeader: "WHAT THE LAB LEARNED BEFORE THE END",
  },
  mandate: {
    icon: "⏳",
    heading: "Mandate Lapsed",
    subhead: "Funding Period Closed",
    body: "The extended grant period has ended without reaching the capstone synthesis. The funding committee has closed the file. The lab's partial evidence base remains on record — but the line of inquiry is officially concluded.",
    insightHeader: "FINDINGS BEFORE CLOSURE",
  },
  funding: {
    icon: "💸",
    heading: "Lab Insolvent",
    subhead: "Funding Exhausted",
    body: "The lab has run out of money and no funding sources remain. Equipment contracts have lapsed. The graduate students have quietly updated their CVs. At least BrainRush® still credits you on their website.",
    insightHeader: "RESEARCH COMPLETED BEFORE INSOLVENCY",
  },
  abandoned: {
    icon: "🚪",
    heading: "Research Abandoned",
    subhead: "Line of Inquiry Closed",
    body: "The lab closed without publishing. The grant committee has noted the outcome. Your methodological choices left no viable path forward — and when the moment came, you walked away rather than defend what you had.",
    insightHeader: "WHAT THE LAB LEARNED BEFORE CLOSING",
  },
  published_partial: {
    icon: "📄",
    heading: "Partial Publication",
    subhead: "Incomplete Evidence Base",
    body: "The lab submitted what it had. Reviewers noted the methodological gaps in the discussion section. The findings are in the record — limited, contested, but present. Future researchers may build on what you started.",
    insightHeader: "FINDINGS SUBMITTED FOR THE RECORD",
  },
};

export default function GameComplete({ rep, insights, completedCount, totalCount, onReturn, failed = null }) {
  if (failed) {
    const cfg = FAILURE_CONFIG[failed] ?? FAILURE_CONFIG.reputation;
    return (
      <div className="complete-screen">
        <div style={{ fontSize: 64, marginBottom: 16 }}>{cfg.icon}</div>
        <h1 className="serif" style={{ color: "var(--danger)" }}>{cfg.heading}</h1>
        <div style={{ fontSize: 18, fontWeight: 700, margin: "12px 0", color: "var(--muted)" }}>
          {cfg.subhead}
        </div>
        <p style={{ marginBottom: 8 }}>{cfg.body}</p>
        <p style={{ marginBottom: 32 }}>
          Studies completed: {completedCount}{totalCount ? ` of ${totalCount}` : ""} · Insights collected: {insights.length}
        </p>
        {insights.length > 0 && (
          <div style={{ maxWidth: 480, width: "100%", marginBottom: 32, textAlign: "left" }}>
            <div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: ".1em", marginBottom: 12 }}>
              {cfg.insightHeader}
            </div>
            {insights.map((ins, i) => (
              <div key={i} className="insight-box" style={{ marginBottom: 10 }}>
                <div className="insight-label">💡 {ins.title}</div>
                <div className="insight-body" style={{ marginTop: 4 }}>{ins.body}</div>
              </div>
            ))}
          </div>
        )}
        <button className="run-btn" onClick={onReturn}>Try Again →</button>
      </div>
    );
  }

  return (
    <div className="complete-screen">
      <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
      <h1 className="serif" style={{ color: "var(--synth)" }}>Research Complete</h1>
      <div style={{ fontSize: 36, fontWeight: 700, margin: "12px 0", color: "var(--text)" }}>
        {rep} Reputation
      </div>
      <p style={{ marginBottom: 8 }}>
        Your lab has built the full evidence base — from first-person experience to field-defining synthesis.
        You now understand why research methods exist, and why choosing the wrong one costs time, funding, and credibility.
      </p>
      <p style={{ marginBottom: 32 }}>
        Studies completed: {completedCount}{totalCount ? ` of ${totalCount}` : ""} · Insights collected: {insights.length}
      </p>
      {insights.length > 0 && (
        <div style={{ maxWidth: 480, width: "100%", marginBottom: 32, textAlign: "left" }}>
          <div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: ".1em", marginBottom: 12 }}>YOUR METHODOLOGICAL INSIGHTS</div>
          {insights.map((ins, i) => (
            <div key={i} className="insight-box" style={{ marginBottom: 10 }}>
              <div className="insight-label">💡 {ins.title}</div>
              <div className="insight-body" style={{ marginTop: 4 }}>{ins.body}</div>
            </div>
          ))}
        </div>
      )}
      <button className="run-btn" onClick={onReturn}>Return to Lab →</button>
    </div>
  );
}
