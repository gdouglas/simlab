import { ALL_DOMAINS } from '../data/domains/index.js';

export default function DomainSelect({ onSelect, rep }) {
  return (
    <div className="domain-screen">
      <div className="domain-hero">
        <h1 className="serif">The Research Lab</h1>
        <p>CHOOSE YOUR LINE OF INQUIRY</p>
      </div>
      <div className="domain-grid">
        {ALL_DOMAINS.map(d => {
          const locked = rep < d.unlockRep;
          return (
            <div key={d.id} className={`domain-card ${locked ? "locked" : "unlocked"}`}
              onClick={() => !locked && onSelect(d.id)}>
              <div className="d-icon">{d.icon}</div>
              <div className="d-name">{d.name}</div>
              <div className="d-tag">{d.tagline}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
                📅 {d.mandateSeasons}-season mandate
              </div>
              {locked && <div className="d-lock">🔒 Requires {d.unlockRep} reputation</div>}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 24, fontSize: 13, color: "var(--muted)", textAlign: "center", maxWidth: 400, lineHeight: 1.6 }}>
        Your lab's reputation unlocks new domains. Build evidence layer by layer — Explore → Describe → Test → Synthesize.
      </div>
    </div>
  );
}
