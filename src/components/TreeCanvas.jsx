import { LAYER } from '../data/layers.js';
import { COL_W, ROW_H, NODE_W, NODE_H, nodeCenter, nodeStatus, nodeRevealLevel } from '../utils/tree.js';
import { SPECIALTY_HINT } from './ConsultModal.jsx';

export default function TreeCanvas({ domain, completed, team, consultations, onSelectNode, onConsultNode }) {
  const nodes = domain.nodes;
  const canvasW = domain.gridCols * COL_W + 20;
  const canvasH = domain.gridRows * ROW_H + 20;

  const getRevealLevel = (node) => nodeRevealLevel(node, completed, team, consultations);
  const getStatus = (node) => nodeStatus(node, completed);

  // Edges: only draw when child node is at least "titled" (staff covers its layer)
  const edges = [];
  nodes.forEach(node => {
    const childLevel = getRevealLevel(node);
    if (childLevel === "placeholder") return;

    (node.requires || []).forEach(req => {
      const parent = nodes.find(n => n.id === req);
      if (!parent) return;
      const parentLevel = getRevealLevel(parent);
      if (parentLevel === "placeholder") return;

      const pc = nodeCenter(parent.pos);
      const cc = nodeCenter(node.pos);
      const parentStatus = getStatus(parent);
      const completed = parentStatus !== "locked" && parentStatus !== "available";
      const childLocked = childLevel === "titled" || childLevel === "consulted";

      edges.push({
        x1: pc.x, y1: pc.y + NODE_H / 2,
        x2: cc.x, y2: cc.y - NODE_H / 2,
        active: completed && !childLocked,
        dim: childLocked,
      });
    });
  });

  return (
    <div className="tree-canvas-wrap">
      <div className="tree-canvas" style={{ width: canvasW, height: canvasH }}>
        <svg className="tree-svg" width={canvasW} height={canvasH}>
          {edges.map((e, i) => (
            <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
              stroke={e.active ? "var(--border2)" : "var(--faint)"}
              strokeWidth={e.active ? 1.5 : 1}
              strokeDasharray={e.active ? "none" : "4 4"}
              opacity={e.dim ? 0.5 : 1} />
          ))}
        </svg>

        {nodes.map(node => {
          const c = nodeCenter(node.pos);
          const s = getStatus(node);
          const level = getRevealLevel(node);
          const layer = LAYER[node.layer];
          const consultingStaff = level === "consulted"
            ? team.find(m => m.id === consultations[node.id])
            : null;

          // Placeholder — staff not hired for this layer
          if (level === "placeholder") {
            return (
              <div key={node.id} className="tree-node locked"
                style={{ left: c.x - NODE_W / 2, top: c.y - NODE_H / 2, width: NODE_W, height: NODE_H }}>
                <div className="tn-card" style={{ opacity: 0.35 }}>
                  <div className="tn-layer" style={{ color: layer.color }}>{layer.label}</div>
                  <div className="tn-title" style={{ color: "var(--muted)", letterSpacing: ".1em" }}>? ? ?</div>
                  <div className="tn-status" style={{ color: "var(--faint)" }}>UNKNOWN</div>
                </div>
              </div>
            );
          }

          // Titled — staff hired, consultation available
          if (level === "titled") {
            return (
              <div key={node.id} className="tree-node locked"
                style={{ left: c.x - NODE_W / 2, top: c.y - NODE_H / 2, width: NODE_W, height: NODE_H, cursor: "pointer" }}
                onClick={() => onConsultNode(node)}>
                <div className="tn-card" style={{ borderColor: layer.dim }}>
                  <div className="tn-layer" style={{ color: layer.color }}>{layer.label}</div>
                  <div className="tn-title">{node.title}</div>
                  <div className="tn-status" style={{ color: layer.dim, fontSize: 10 }}>UPCOMING · CONSULT →</div>
                </div>
              </div>
            );
          }

          // Consulted — question + method hint visible
          if (level === "consulted") {
            const hint = consultingStaff ? SPECIALTY_HINT[consultingStaff.specialty] : null;
            return (
              <div key={node.id} className="tree-node locked"
                style={{ left: c.x - NODE_W / 2, top: c.y - NODE_H / 2, width: NODE_W, height: NODE_H }}>
                <div className="tn-card" style={{ borderColor: layer.color }}>
                  <div className="tn-layer" style={{ color: layer.color }}>{layer.label}</div>
                  <div className="tn-title">{node.title}</div>
                  {hint && (
                    <div style={{ fontSize: 10, color: layer.dim, lineHeight: 1.3, marginTop: 2 }}>
                      → {hint}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          // Full — available or completed (existing behavior)
          const color = s === "deadEnd" ? "var(--danger)"
            : s === "failed" ? "#554"
            : s === "strong" ? layer.color
            : s === "partial" ? layer.dim
            : layer.color; // available

          const statusLabel = s === "available" ? "AVAILABLE"
            : s === "deadEnd" ? "DEAD END"
            : s === "failed" ? "INCONCLUSIVE"
            : s === "strong" ? "COMPLETE ✓"
            : "PARTIAL ~";

          return (
            <div key={node.id} className={`tree-node ${s}`}
              style={{ left: c.x - NODE_W / 2, top: c.y - NODE_H / 2, width: NODE_W, height: NODE_H }}
              onClick={() => s === "available" && onSelectNode(node)}>
              <div className="tn-card" style={{
                borderColor: color,
                background: s === "available" ? layer.bg : undefined,
              }}>
                {s !== "available" && (
                  <div className="node-complete-badge" style={{ background: color, color: "#000" }}>
                    {s === "deadEnd" ? "✗ DEAD END" : s === "strong" ? "✓ DONE" : s === "failed" ? "✗ POOR FIT" : "~ DONE"}
                  </div>
                )}
                <div className="tn-layer" style={{ color }}>{layer.label}</div>
                <div className="tn-title">{node.title}</div>
                <div className="tn-status" style={{ color: s === "available" ? color : "var(--muted)" }}>
                  {statusLabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
