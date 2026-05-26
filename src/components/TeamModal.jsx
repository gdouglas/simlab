export default function TeamModal({ team, funding, onHire, onClose }) {
  const specialtyColors = {
    qualitative: "var(--explore)",
    quantitative: "var(--describe)",
    clinical: "var(--test)",
    synthesis: "var(--synth)",
  };
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>LAB TEAM</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16, lineHeight: 1.6 }}>
          Methods are locked until you have a team member with the matching specialty. Hire specialists to expand your methodological toolkit.
        </div>
        {team.map(m => (
          <div key={m.id} style={{ background: "var(--card2)", border: "1px solid var(--border)", borderRadius: 6, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 24 }}>{m.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{m.name}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{m.role}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: specialtyColors[m.specialty], letterSpacing: ".1em", marginTop: 4 }}>
                {m.specialty.toUpperCase()} METHODS
              </div>
            </div>
            {m.hired ? (
              <div style={{ fontSize: 13, color: "var(--synth)", fontWeight: 700 }}>HIRED ✓</div>
            ) : (
              <button className="run-btn"
                style={{ fontSize: 13, padding: "8px 16px", background: funding >= m.cost ? "var(--text)" : "var(--faint)", cursor: funding >= m.cost ? "pointer" : "not-allowed" }}
                onClick={() => funding >= m.cost && onHire(m.id)}>
                ${m.cost}K
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
