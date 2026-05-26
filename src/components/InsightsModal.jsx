export default function InsightsModal({ insights, onClose }) {
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>📖 METHODOLOGICAL INSIGHTS</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        {insights.length === 0 ? (
          <div style={{ color: "var(--muted)", fontSize: 14, fontStyle: "italic", textAlign: "center", padding: "30px 0" }}>
            No insights yet. Complete studies to unlock methodological lessons.
          </div>
        ) : (
          insights.map((ins, i) => (
            <div key={i} className="insight-box" style={{ marginBottom: 10 }}>
              <div className="insight-label">💡 INSIGHT #{i + 1}</div>
              <div className="insight-title">{ins.title}</div>
              <div className="insight-body">{ins.body}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
