import { useState } from 'react';
import { METHODS } from './data/methods.js';
import { DOMAIN_DATA, ALL_DOMAINS } from './data/domains/index.js';
import { TEAM_INIT } from './data/team.js';
import { LAYER } from './data/layers.js';
import { GRANTS, GRANT_INIT } from './data/grants.js';
import { elapsedSeasons } from './utils/calendar.js';
import { nodeStatus } from './utils/tree.js';
import DomainSelect from './components/DomainSelect.jsx';
import HUD from './components/HUD.jsx';
import TreeCanvas from './components/TreeCanvas.jsx';
import StudyModal from './components/StudyModal.jsx';
import TeamModal from './components/TeamModal.jsx';
import InsightsModal from './components/InsightsModal.jsx';
import GrantModal from './components/GrantModal.jsx';
import ExtensionModal from './components/ExtensionModal.jsx';
import PathCollapsedModal from './components/PathCollapsedModal.jsx';
import ConsultModal, { CONSULT_COST, CONSULT_TIME } from './components/ConsultModal.jsx';
import GameComplete from './components/GameComplete.jsx';

const EXTENSION_SEASONS = 5;
const EXTENSION_REP_COST = 15;

export default function App() {
  const [screen, setScreen] = useState("domain-select");
  const [domainId, setDomainId] = useState(null);
  const [resources, setResources] = useState({ funding: 120, time: 14 });
  const [rep, setRep] = useState(0);
  const [completed, setCompleted] = useState({});
  const [team, setTeam] = useState(TEAM_INIT);
  const [activeNode, setActiveNode] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [showGrants, setShowGrants] = useState(false);
  const [insights, setInsights] = useState([]);
  // null | "reputation" | "mandate"
  const [gameFailed, setGameFailed] = useState(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [grantLastUsed, setGrantLastUsed] = useState(GRANT_INIT);
  // Time escalation state
  const [timeExtended, setTimeExtended] = useState(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [showPathCollapsed, setShowPathCollapsed] = useState(false);
  const [consultingNode, setConsultingNode] = useState(null);
  const [consultations, setConsultations] = useState({});

  const domain = domainId ? DOMAIN_DATA[domainId] : null;

  const startDomain = (id) => {
    const meta = ALL_DOMAINS.find(d => d.id === id);
    setDomainId(id);
    setScreen("playing");
    setCompleted({});
    setResources(r => ({ ...r, time: meta?.mandateSeasons ?? 14 }));
    setTimeExtended(false);
    setShowExtensionModal(false);
    setShowPathCollapsed(false);
    setGameFailed(null);
    setConsultations({});
    setConsultingNode(null);
  };

  const handleStudyComplete = (outcome) => {
    if (!outcome || !activeNode) { setActiveNode(null); return; }
    const node = activeNode;
    const m = METHODS[outcome.method];

    // Floor time at 0; detect overflow separately
    const rawNewTime = resources.time - m.time;
    const newTime = Math.max(0, rawNewTime);
    const actualCost = m.cost * costMultiplier;
    const newFunding = resources.funding - actualCost;
    setResources({ funding: newFunding, time: newTime });

    const newRep = Math.max(0, rep + outcome.rep);
    setRep(newRep);

    const newCompleted = { ...completed, [node.id]: { ...outcome, nodeId: node.id } };
    setCompleted(newCompleted);

    if (outcome.insight) {
      setInsights(ins => {
        if (ins.find(i => i.title === outcome.insight.title)) return ins;
        return [...ins, outcome.insight];
      });
    }

    // Resolve failure/win priority. Use a flag so path-collapse check only
    // runs when nothing else has been queued.
    let failureQueued = false;

    // Capstone win takes priority over all failure checks
    const willComplete = node.isCapstone && (outcome.fit === "strong" || outcome.fit === "partial");
    if (willComplete) {
      setTimeout(() => setGameComplete(true), 400);
      failureQueued = true;
    } else if (rep > 0 && newRep === 0) {
      // Reputation collapse
      setTimeout(() => setGameFailed("reputation"), 400);
      failureQueued = true;
    } else if (rawNewTime <= 0) {
      // Time expiry — phase 1 or phase 3
      if (!timeExtended) {
        setTimeout(() => setShowExtensionModal(true), 400);
      } else {
        setTimeout(() => setGameFailed("mandate"), 400);
      }
      failureQueued = true;
    } else if (newFunding < 10) {
      // Funding soft-lock — only fails if no grants are available either
      const newElapsed = elapsedSeasons(newTime, domain?.mandateSeasons ?? 14);
      const anyGrantAvailable = GRANTS.some(g => {
        const seasonsElapsedSinceLast = newElapsed - grantLastUsed[g.id];
        return seasonsElapsedSinceLast >= g.cooldownSeasons && newRep >= g.repReq;
      });
      if (!anyGrantAvailable) {
        setTimeout(() => setGameFailed("funding"), 400);
        failureQueued = true;
      }
    }

    // Path collapse — method choices left no available nodes
    if (!failureQueued) {
      const anyAvailable = domain.nodes.some(n =>
        !newCompleted[n.id] && nodeStatus(n, newCompleted) === "available"
      );
      if (!anyAvailable) {
        setTimeout(() => setShowPathCollapsed(true), 400);
      }
    }

    setActiveNode(null);
  };

  const handlePathCollapsed = (choice) => {
    setShowPathCollapsed(false);
    if (choice === "abandon") {
      setRep(r => Math.max(0, r - 20));
      setGameFailed("abandoned");
    } else {
      setRep(r => Math.max(0, r - 5));
      setGameFailed("published_partial");
    }
  };

  const handleConsult = (node) => {
    const staffMember = team.find(m => m.hired && m.revealLayer === node.layer);
    setResources(r => ({ funding: r.funding - CONSULT_COST, time: r.time - CONSULT_TIME }));
    setConsultations(c => ({ ...c, [node.id]: staffMember?.id }));
    setConsultingNode(null);
  };

  const handleExtension = (accepted) => {
    setShowExtensionModal(false);
    if (accepted) {
      setTimeExtended(true);
      setRep(r => Math.max(0, r - EXTENSION_REP_COST));
      setResources(r => ({ ...r, time: EXTENSION_SEASONS }));
    } else {
      setGameFailed("mandate");
    }
  };

  const handleGrant = (grant) => {
    const currentElapsed = elapsedSeasons(resources.time, domain?.mandateSeasons ?? 14);
    setGrantLastUsed(prev => ({ ...prev, [grant.id]: currentElapsed }));
    setResources(r => ({
      funding: r.funding + grant.amount,
      time: r.time - grant.timeCost,
    }));
    if (grant.repCost > 0) {
      setRep(r => Math.max(0, r - grant.repCost));
    }
    setShowGrants(false);
  };

  const handleHire = (memberId) => {
    const member = team.find(m => m.id === memberId);
    if (!member || member.hired || resources.funding < member.cost) return;
    setResources(r => ({ ...r, funding: r.funding - member.cost }));
    setTeam(t => t.map(m => m.id === memberId ? { ...m, hired: true } : m));
    setShowTeam(false);
  };

  const handleReturn = () => {
    setGameComplete(false);
    setGameFailed(null);
    setTimeExtended(false);
    setShowExtensionModal(false);
    setShowPathCollapsed(false);
    setConsultations({});
    setConsultingNode(null);
    setScreen("domain-select");
    setCompleted({});
  };

  const isOver = gameComplete || !!gameFailed;
  const costMultiplier = timeExtended ? 2 : 1;

  return (
    <div className="game-wrap">
      {screen === "domain-select" && (
        <DomainSelect onSelect={startDomain} rep={rep} />
      )}
      {screen === "playing" && domain && !isOver && (
        <>
          <HUD domain={domain} resources={resources} rep={rep}
            onShowInsights={() => setShowInsights(true)}
            insightCount={insights.length}
            onHire={() => setShowTeam(true)}
            onShowGrants={() => setShowGrants(true)}
            team={team}
            overtime={timeExtended} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="intro-banner">
              <div className="intro-text">{domain.intro}</div>
              <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                {Object.entries(LAYER).map(([k, v]) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: v.color }} />
                    <span style={{ color: v.color, fontWeight: 700 }}>{v.label}</span>
                    <span style={{ color: "var(--muted)" }}>— {v.q}</span>
                  </div>
                ))}
              </div>
            </div>
            <TreeCanvas domain={domain} completed={completed} team={team}
              consultations={consultations} onSelectNode={setActiveNode}
              onConsultNode={setConsultingNode} />
          </div>
          {activeNode && (
            <StudyModal node={activeNode} team={team} resources={resources}
              costMultiplier={costMultiplier} onClose={handleStudyComplete} />
          )}
          {showInsights && <InsightsModal insights={insights} onClose={() => setShowInsights(false)} />}
          {showTeam && <TeamModal team={team} funding={resources.funding} onHire={handleHire} onClose={() => setShowTeam(false)} />}
          {showGrants && (
            <GrantModal rep={rep} resources={resources} grantLastUsed={grantLastUsed}
              mandateSeasons={domain?.mandateSeasons ?? 14}
              onApply={handleGrant} onClose={() => setShowGrants(false)} />
          )}
          {showExtensionModal && (
            <ExtensionModal rep={rep} completedCount={Object.keys(completed).length} onDecide={handleExtension} />
          )}
          {consultingNode && (
            <ConsultModal
              node={consultingNode}
              staffMember={team.find(m => m.hired && m.revealLayer === consultingNode.layer)}
              resources={resources}
              onConfirm={() => handleConsult(consultingNode)}
              onClose={() => setConsultingNode(null)} />
          )}
          {showPathCollapsed && (
            <PathCollapsedModal completedCount={Object.keys(completed).length} insights={insights} onDecide={handlePathCollapsed} />
          )}
        </>
      )}
      {isOver && (
        <GameComplete
          rep={rep}
          insights={insights}
          completedCount={Object.keys(completed).length}
          totalCount={domain?.nodes.length ?? 0}
          onReturn={handleReturn}
          failed={gameFailed}
        />
      )}
    </div>
  );
}
