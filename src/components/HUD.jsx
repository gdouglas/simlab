import { calendarLabel, seasonUrgency } from '../utils/calendar.js';

export default function HUD({ domain, resources, rep, onShowInsights, insightCount, onHire, onShowGrants, team, overtime }) {
  const mandateSeasons = domain?.mandateSeasons ?? 14;
  const maxRep = 250;
  const urgency = overtime ? "critical" : seasonUrgency(resources.time);
  const barColor = urgency === "critical" ? "var(--danger)" : urgency === "warning" ? "var(--explore)" : "var(--describe)";
  const barPct = overtime ? 100 : (resources.time / mandateSeasons) * 100;
  const label = overtime ? "OVERTIME" : calendarLabel(resources.time, mandateSeasons);

  return (
    <div className="hud" style={overtime ? { borderBottom: "2px solid var(--danger)" } : {}}>
      <div className="hud-title">{domain?.icon} {domain?.name} · {domain?.tagline}</div>
      {overtime && (
        <div style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: ".15em",
          color: "var(--danger)",
          padding: "2px 8px",
          border: "1px solid var(--danger)",
          borderRadius: 3,
          flexShrink: 0,
        }}>
          ⚠ OVERTIME
        </div>
      )}

      <div className="hud-res">
        <span>💰</span>
        <span className="hud-res-val" style={{ color: resources.funding < 20 ? "var(--danger)" : "var(--text)" }}>
          ${resources.funding}K
        </span>
      </div>

      <div className="season-display">
        <div className="season-label" style={{ color: barColor }}>{label}</div>
        <div className="season-bar-track">
          <div className="season-bar-fill" style={{ width: `${barPct}%`, background: barColor }} />
        </div>
        <div className="season-count" style={{ color: urgency === "normal" ? "var(--muted)" : barColor }}>
          {resources.time} left
        </div>
      </div>

      <div className="rep-bar">
        <span style={{ fontSize: 12, color: "var(--muted)" }}>REP</span>
        <div className="rep-track"><div className="rep-fill" style={{ width: `${Math.min(100, (rep / maxRep) * 100)}%` }} /></div>
        <span style={{ fontSize: 13, fontWeight: 700 }}>{rep}</span>
      </div>

      <button className="hud-btn" onClick={onShowGrants}>🏦 Grants</button>
      <button className="hud-btn" onClick={onHire}>Team ({team.filter(t => t.hired).length}/{team.length})</button>
      <button className="hud-btn" onClick={onShowInsights}>
        📖 Insights {insightCount > 0 && `(${insightCount})`}
      </button>
    </div>
  );
}
