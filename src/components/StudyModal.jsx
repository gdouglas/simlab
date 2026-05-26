import { useState } from 'react';
import { METHODS } from '../data/methods.js';
import { LAYER } from '../data/layers.js';
import { methodAvailable } from '../utils/tree.js';

export default function StudyModal({ node, team, resources, costMultiplier = 1, onClose }) {
  const [selected, setSelected] = useState(null);
  const [phase, setPhase] = useState("pick"); // pick | running | result
  const [outcome, setOutcome] = useState(null);
  const layerColor = LAYER[node.layer].color;

  const availableMethods = Object.keys(node.outcomes);

  const runStudy = () => {
    const m = METHODS[selected];
    setPhase("running");
    setTimeout(() => {
      const out = node.outcomes[selected];
      setOutcome({ ...out, method: selected, methodName: m.name, methodIcon: m.icon });
      setPhase("result");
    }, 2000);
  };

  if (phase === "running") {
    const m = METHODS[selected];
    return (
      <div className="overlay">
        <div className="modal" style={{ textAlign: "center", minHeight: 260 }}>
          <div className="running-screen">
            <div style={{ fontSize: 32 }}>{m.icon}</div>
            <div style={{ fontSize: 14, color: "var(--muted)", letterSpacing: ".1em" }}>RUNNING {m.name.toUpperCase()}</div>
            <div className="running-dots"><span /><span /><span /></div>
            <div style={{ fontSize: 13, color: "var(--muted)", maxWidth: 320, lineHeight: 1.6, fontStyle: "italic" }}>
              Collecting data, reviewing protocols, analyzing findings...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result" && outcome) {
    const fitColors = { strong: "var(--synth)", partial: "var(--warn)", poor: "var(--danger)" };
    const fitLabels = { strong: "✅ STRONG FIT", partial: "⚠️ PARTIAL FIT", poor: "❌ POOR FIT" };
    const repColor = outcome.rep > 0 ? "var(--synth)" : "var(--danger)";
    return (
      <div className="overlay">
        <div className="modal">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>{outcome.methodIcon} {outcome.methodName}</div>
            <button className="close-btn" onClick={() => onClose(outcome)}>×</button>
          </div>
          <div className="result-fit" style={{ background: fitColors[outcome.fit], color: "#000" }}>{fitLabels[outcome.fit]}</div>
          <div className="result-title serif" style={{ color: fitColors[outcome.fit] }}>{outcome.title}</div>
          <div className="result-narrative">{outcome.result}</div>
          <div className="debrief-box">
            <div className="debrief-label">🎓 METHODOLOGICAL DEBRIEF</div>
            <div className="debrief-text">{outcome.debrief}</div>
          </div>
          {outcome.insight && (
            <div className="insight-box">
              <div className="insight-label">💡 INSIGHT UNLOCKED</div>
              <div className="insight-title">{outcome.insight.title}</div>
              <div className="insight-body">{outcome.insight.body}</div>
            </div>
          )}
          <div className="rep-delta">
            <span style={{ color: "var(--muted)", fontSize: 13 }}>REPUTATION</span>
            <span className="rep-delta-val" style={{ color: repColor }}>{outcome.rep > 0 ? `+${outcome.rep}` : outcome.rep}</span>
            {outcome.unlocks?.length > 0 && (
              <span style={{ fontSize: 12, color: "var(--synth)" }}>→ {outcome.unlocks.length} new node{outcome.unlocks.length > 1 ? "s" : ""} unlocked</span>
            )}
          </div>
          <button className="run-btn" onClick={() => onClose(outcome)}>Continue Research →</button>
        </div>
      </div>
    );
  }

  // Pick phase
  const selectedMethod = selected ? METHODS[selected] : null;
  const effectiveCost = selectedMethod ? selectedMethod.cost * costMultiplier : 0;
  const canRun = selected && methodAvailable(selected, team, METHODS) && resources.funding >= effectiveCost;
  const isOvertime = costMultiplier > 1;

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose(null)}>
      <div className="modal">
        {isOvertime && (
          <div style={{
            background: "rgba(var(--danger-rgb, 220,53,69), 0.12)",
            border: "1px solid var(--danger)",
            borderRadius: 6,
            padding: "8px 14px",
            marginBottom: 14,
            fontSize: 12,
            fontWeight: 700,
            color: "var(--danger)",
            letterSpacing: ".1em",
          }}>
            ⚠ OVERTIME — All study costs are doubled (overhead penalties apply)
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <div className="modal-layer" style={{ color: layerColor }}>{LAYER[node.layer].label} LAYER · {LAYER[node.layer].q}</div>
          <button className="close-btn" onClick={() => onClose(null)}>×</button>
        </div>
        <div className="modal-title serif">{node.title}</div>
        <div className="modal-q">{node.question}</div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14, letterSpacing: ".06em" }}>SELECT A RESEARCH METHOD</div>
        <div className="method-grid">
          {availableMethods.map(mId => {
            const m = METHODS[mId];
            if (!m) return null;
            const available = methodAvailable(mId, team, METHODS);
            const actualCost = m.cost * costMultiplier;
            const affordable = resources.funding >= actualCost;
            const disabled = !available || !affordable;
            return (
              <div key={mId} className={`method-card ${selected === mId ? "selected" : ""} ${disabled ? "disabled" : ""}`}
                onClick={() => !disabled && setSelected(mId)}>
                <div className="mc-head">
                  <span className="mc-icon">{m.icon}</span>
                  <span className="mc-name">{m.name}</span>
                </div>
                <div className="mc-blurb">{m.blurb}</div>
                <div className="mc-strength">↑ {m.strength}</div>
                <div className="mc-limit">↓ {m.limit}</div>
                <div className="mc-costs">
                  <span className="mc-cost" style={isOvertime ? { color: "var(--danger)" } : {}}>
                    💰 ${actualCost}K{isOvertime && ` (2×)`}
                  </span>
                  <span className="mc-cost">⏳ {m.time} seasons</span>
                  {m.pts > 0 && <span className="mc-cost">👥 n={m.pts}</span>}
                </div>
                {!available && <div className="mc-locked-badge">🔒 Hire {m.specialty} specialist</div>}
                {available && !affordable && <div className="mc-locked-badge">⚠️ Insufficient funding</div>}
              </div>
            );
          })}
        </div>
        <div className="run-row">
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            {selected && methodAvailable(selected, team, METHODS)
              ? `Will cost $${METHODS[selected].cost * costMultiplier}K · ${METHODS[selected].time} seasons`
              : "Select a method to proceed"}
          </div>
          <button className="run-btn" disabled={!canRun} onClick={runStudy}>Run Study →</button>
        </div>
      </div>
    </div>
  );
}
