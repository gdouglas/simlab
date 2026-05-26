import { LAYER } from '../data/layers.js';

export const CONSULT_COST = 15;
export const CONSULT_TIME = 1;

const SPECIALTY_HINT = {
  qualitative:  "qualitative, in-depth inquiry",
  quantitative: "quantitative, population-level analysis",
  clinical:     "experimental or quasi-experimental design",
  synthesis:    "synthesis of existing evidence",
};

export default function ConsultModal({ node, staffMember, resources, onConfirm, onClose }) {
  const canAfford = resources.funding >= CONSULT_COST && resources.time >= CONSULT_TIME;
  const layerColor = LAYER[node.layer].color;

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420, borderTop: `3px solid ${layerColor}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".15em", color: layerColor }}>
            {LAYER[node.layer].label} LAYER · CONSULTATION
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="serif" style={{ fontSize: 20, marginBottom: 12, color: "var(--text)" }}>
          {node.title}
        </div>

        <div style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6, marginBottom: 20, borderLeft: "2px solid var(--border2)", paddingLeft: 14 }}>
          Ask {staffMember.icon} {staffMember.name} to review the scope of this study and advise on the appropriate methodological approach.
        </div>

        <div style={{ background: "var(--card2)", border: "1px solid var(--border2)", borderRadius: 6, padding: 14, marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", color: "var(--muted)", marginBottom: 10 }}>
            CONSULTATION COST
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--danger)" }}>−${CONSULT_COST}K</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>funding</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--warn)" }}>−{CONSULT_TIME}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>season</div>
            </div>
          </div>
          {!canAfford && (
            <div style={{ marginTop: 10, fontSize: 13, color: "var(--danger)", fontWeight: 600 }}>
              Insufficient resources for this consultation.
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {canAfford && (
            <button className="run-btn" onClick={onConfirm}>
              Consult {staffMember.name} →
            </button>
          )}
          <button onClick={onClose} style={{
            background: "none",
            border: "1px solid var(--border2)",
            color: "var(--muted)",
            borderRadius: 5,
            padding: "12px 20px",
            fontSize: 13,
            fontFamily: "inherit",
            cursor: "pointer",
          }}>
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}

export { SPECIALTY_HINT };
