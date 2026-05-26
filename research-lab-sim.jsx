import { useState, useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
// GAME DATA
// ═══════════════════════════════════════════════════════════════

const METHODS = {
  phenomenology: { name: "Phenomenological Study", icon: "💭", cost: 14, time: 3, pts: 12, specialty: "qualitative", blurb: "In-depth interviews exploring lived experience.", strength: "Depth of meaning & experience", limit: "Cannot establish prevalence or causation" },
  grounded:      { name: "Grounded Theory", icon: "🌱", cost: 20, time: 4, pts: 15, specialty: "qualitative", blurb: "Builds theory inductively from iterative coding.", strength: "Generates novel conceptual models", limit: "Time-intensive; generalizability questioned" },
  caseStudy:     { name: "Case Study", icon: "📋", cost: 10, time: 2, pts: 5, specialty: "qualitative", blurb: "In-depth investigation of one case.", strength: "Rich contextual detail", limit: "Reviewers question representativeness" },
  survey:        { name: "Cross-Sectional Survey", icon: "📝", cost: 12, time: 1, pts: 150, specialty: "quantitative", blurb: "Large-sample snapshot at one point in time.", strength: "Prevalence; population-level patterns", limit: "Cannot establish causation; misses nuance" },
  cohort:        { name: "Cohort Study", icon: "⏱️", cost: 30, time: 5, pts: 200, specialty: "quantitative", blurb: "Follows a group over time toward outcomes.", strength: "Temporal ordering; incidence rates", limit: "Slow and expensive; loss to follow-up" },
  caseControl:   { name: "Case-Control Study", icon: "⚖️", cost: 20, time: 2, pts: 80, specialty: "quantitative", blurb: "Compares outcome cases to matched controls.", strength: "Efficient for rare outcomes", limit: "Recall bias; cannot establish incidence" },
  observational: { name: "Observational Study", icon: "👁️", cost: 15, time: 2, pts: 60, specialty: "quantitative", blurb: "Watch what happens without intervening.", strength: "Naturalistic; no intervention bias", limit: "Cannot establish causation" },
  rct:           { name: "Randomized Controlled Trial", icon: "🧪", cost: 55, time: 4, pts: 100, specialty: "clinical", blurb: "Randomly assigns to intervention vs. control.", strength: "Gold standard for causation", limit: "Expensive; requires prior groundwork" },
  quasiExp:      { name: "Quasi-Experimental", icon: "🔬", cost: 30, time: 3, pts: 80, specialty: "quantitative", blurb: "Tests interventions without full randomization.", strength: "Feasible when RCT is impossible", limit: "Confounding harder to rule out" },
  systematicReview: { name: "Systematic Review", icon: "📚", cost: 20, time: 3, pts: 0, specialty: "synthesis", blurb: "Rigorously synthesizes all relevant prior studies.", strength: "Highest-level evidence summary", limit: "Requires mature body of literature" },
  metaAnalysis:  { name: "Meta-Analysis", icon: "📊", cost: 25, time: 4, pts: 0, specialty: "synthesis", blurb: "Statistically pools effect sizes across studies.", strength: "Precision; resolves conflicting results", limit: "Quality depends on input studies" },
};

const LAYER = {
  explore:    { label: "EXPLORE",    color: "#D4943A", dim: "#7A500F", bg: "#1E1408", q: "What is this phenomenon?" },
  describe:   { label: "DESCRIBE",   color: "#2AACAC", dim: "#0E5A5A", bg: "#081818", q: "How common? Who is affected?" },
  test:       { label: "TEST",       color: "#9B6FD4", dim: "#4A2A80", bg: "#130A20", q: "Does X cause Y?" },
  synthesize: { label: "SYNTHESIZE", color: "#3AB87A", dim: "#147040", bg: "#081A10", q: "What does it all mean?" },
};

// ── MENTAL HEALTH DOMAIN ──────────────────────────────────────
const MH_NODES = [
  {
    id: "mh1", title: "Inside the Experience",
    question: "What is it actually like to experience academic burnout as a student?",
    layer: "explore", requires: [], pos: { col: 2, row: 0 },
    outcomes: {
      phenomenology: { fit: "strong", rep: 16, title: "🔥 Breakthrough", result: "14 in-depth interviews yield three core themes: loss of meaning, invisible threshold moments, and social withdrawal. Reviewers say: 'This is the conceptual map the field has been missing.'", debrief: "Phenomenology was ideal — you needed to understand the experience before you could measure it. This depth is what makes everything downstream possible.", insight: { title: "Explore Before You Measure", body: "Quantitative tools can only measure constructs that already exist. Qualitative exploration builds the map — you need the map before you can take measurements." }, unlocks: ["mh2","mh3"] },
      grounded:      { fit: "strong", rep: 18, title: "🔥 New Theory", result: "Iterative coding of 18 interviews produces a stage model: Engagement → Erosion → Threshold → Collapse. Reviewers call it 'the most useful burnout framework in a decade.'", debrief: "Grounded theory was perfect — you let theory emerge from the data rather than imposing an existing framework. Exactly right for an under-theorized area.", insight: { title: "Let the Data Lead", body: "When theory is absent or weak, don't impose one. Grounded theory generates conceptual models from raw experience — invaluable at the frontier of a new area." }, unlocks: ["mh2","mh3"] },
      caseStudy:     { fit: "partial", rep: 6, title: "⚠️ Promising, Limited", result: "Three rich student cases reveal meaningful patterns — but conference reviewers ask: 'How do we know these three are typical?' Your findings are labelled 'preliminary' and generate calls for broader study.", debrief: "Case studies give depth, but sacrifice breadth. Useful for generating hypotheses, but a broader qualitative method would have given your findings more traction.", insight: { title: "Depth vs. Breadth", body: "Case studies are powerful for one rich account. But reviewers will always ask about representativeness. Plan your follow-up carefully." }, unlocks: ["mh2"] },
      survey:        { fit: "poor",  rep: -3, title: "✗ Shallow Water", result: "Your Likert scales reveal 68% of students 'feel stressed sometimes.' One reviewer writes: 'The authors measured the surface of a phenomenon they do not yet understand.'", debrief: "You reached for measurement before understanding. Without prior qualitative exploration, your survey constructs were too shallow to reveal anything meaningful.", insight: { title: "Don't Measure What You Haven't Understood", body: "Surveys can only measure what you've already conceptualized. Jumping to quantitative measurement without exploratory groundwork produces thin, contested findings." }, unlocks: [] },
      rct:           { fit: "poor",  rep: -5, title: "✗ IRB Blocked", result: "The ethics board returns your application: 'What intervention are you testing, and on what theoretical basis?' The study is blocked. You've lost 2 months.", debrief: "RCTs test interventions. Without understanding the phenomenon and identifying mechanisms, there is no basis for an experimental manipulation. Build the foundation first.", insight: { title: "Epistemic Layers Are Logical, Not Bureaucratic", body: "You cannot test what you haven't described. The research hierarchy exists because each layer creates the conditions for the next." }, unlocks: [] },
    }
  },
  {
    id: "mh2", title: "The Scale of the Problem",
    question: "How prevalent is burnout among students, and which groups are most affected?",
    layer: "describe", requires: ["mh1"], pos: { col: 1, row: 1 },
    outcomes: {
      survey:        { fit: "strong", rep: 14, title: "🔥 Clear Picture", result: "1,200 students surveyed. 34% meet burnout criteria. First-year and Masters students are disproportionately affected. The VP of Students calls your lab directly.", debrief: "Cross-sectional surveys are ideal for prevalence — you need breadth, not depth, and a snapshot is sufficient to count cases and compare groups. Perfect fit.", insight: { title: "Surveys Measure Prevalence", body: "When the question is 'how many?' or 'who is most affected?', large-sample surveys are the right tool. Use them for description, not causation." }, unlocks: ["mh4"] },
      cohort:        { fit: "partial", rep: 7, title: "⚠️ Rich but Slow", result: "Following 300 students over two years gives you incidence data, but the study takes years and the university needs answers now. Findings eventually publish, but the window for action has passed.", debrief: "Cohort studies answer longitudinal questions. For a simple prevalence snapshot, a cross-sectional survey is faster, cheaper, and equally appropriate.", insight: { title: "Match Design to Urgency", body: "Cohort designs are powerful but slow. For a prevalence snapshot, cross-sectional surveys answer the question in weeks, not years." }, unlocks: ["mh4"] },
      observational: { fit: "partial", rep: 5, title: "⚠️ Behavioral Patterns Only", result: "Observation captures library avoidance and social withdrawal — visible behaviors — but can't tell you how many students are clinically burned out.", debrief: "Observational studies capture behavior; they can't capture internal states or count clinical cases. You needed a survey to get prevalence.", insight: null, unlocks: ["mh4"] },
      phenomenology: { fit: "poor",  rep: -2, title: "✗ Can't Count Experience", result: "Deep interviews give you powerful stories — but you still have no idea how many students are affected. A funder withdraws, citing 'complete absence of scope data.'", debrief: "Qualitative methods illuminate experience but cannot establish prevalence. When the question shifts to 'how many?', you need quantitative tools.", insight: { title: "Qualitative Methods Cannot Count", body: "Qualitative research answers 'what' and 'how'. For 'how many' and 'how often', you need quantitative designs. Know which question you're actually asking." }, unlocks: [] },
      rct:           { fit: "poor",  rep: -4, title: "✗ Wrong Tool", result: "You cannot randomize students into 'having burnout' to measure its prevalence. The design is incoherent. Reviewers are puzzled by the submission.", debrief: "RCTs are for testing interventions, not describing populations. Prevalence questions need descriptive designs — surveys, cohort studies.", insight: null, unlocks: [] },
    }
  },
  {
    id: "mh3", title: "Tracing the Risk Factors",
    question: "Which academic, social, and institutional factors are most strongly associated with burnout?",
    layer: "describe", requires: ["mh1"], pos: { col: 3, row: 1 },
    outcomes: {
      cohort:      { fit: "strong", rep: 16, title: "🔥 Risk Factors Confirmed", result: "400 students followed over two years. Five independent predictors emerge: debt load, advisor quality, belonging, perfectionism, and departmental culture. Temporal ordering is now clear.", debrief: "The cohort design gave you temporal ordering — you know risk factors preceded burnout, not just that they co-occur. This is critical groundwork for any future causal claims.", insight: { title: "Cohorts Establish Sequence", body: "A cohort study follows people forward in time, establishing what came before the outcome — the essential foundation for causal reasoning." }, unlocks: ["mh5","mh6"] },
      caseControl: { fit: "strong", rep: 13, title: "🔥 Efficient Discovery", result: "120 burned-out students vs. 120 matched controls. Isolation and perfectionism emerge as the strongest retrospective predictors. An efficient study at a fraction of cohort cost.", debrief: "Case-control was smart here — you had visible outcomes and worked backward. Efficient for identifying risk factors without the cost of a full cohort.", insight: { title: "Case-Control Works Backward", body: "When outcomes are visible, start there and look back at exposures. More efficient than cohort designs for risk factor identification." }, unlocks: ["mh5","mh6"] },
      survey:      { fit: "partial", rep: 6, title: "⚠️ Associations, Not Sequence", result: "Correlates of burnout identified — but reviewers contest causal interpretation: 'Did perfectionism cause burnout, or did burnout increase perfectionism?' You cannot say.", debrief: "Surveys measure associations but not temporal order. Since everything is measured at the same time, you can't establish what came first — a critical gap for risk factor claims.", insight: { title: "Correlation Has No Direction", body: "Cross-sectional surveys can't tell you the order of events. To establish what predicts what, you need longitudinal data." }, unlocks: ["mh5"] },
      observational:{ fit: "partial", rep: 4, title: "⚠️ Ecological Findings", result: "Observations capture visible behaviors — attendance patterns, social clustering — but miss internal predictors. Reviewers call findings 'ecological' and 'insufficient for policy recommendations.'", debrief: "Observational studies capture behavior, not internal history. For identifying risk factors that include personality and past experiences, you needed retrospective or longitudinal designs.", insight: null, unlocks: ["mh5"] },
      rct:         { fit: "poor",  rep: -4, title: "✗ Can't Randomize Risk Factors", result: "You cannot randomize students to have perfectionism or debt. The IRB returns the application. The design is ethically impossible.", debrief: "You cannot randomize exposure to naturally-occurring characteristics. Observational designs exist precisely for when the 'exposure' cannot be assigned.", insight: null, unlocks: [] },
    }
  },
  {
    id: "mh4", title: "The Mindfulness Intervention",
    question: "Does an 8-week mindfulness-based stress reduction program reduce burnout in at-risk students?",
    layer: "test", requires: ["mh2"], pos: { col: 1, row: 2 },
    outcomes: {
      rct:      { fit: "strong", rep: 20, title: "🔥 Causal Evidence", result: "180 at-risk students randomized to MBSR or waitlist. At 8 weeks: significant burnout reduction in the intervention group (d = 0.62). Reviewers call it 'the first credible causal evidence in this area.'", debrief: "Randomization is what makes this causal. By randomly assigning students, you ruled out that 'motivated students self-selected into mindfulness AND recovered.' That's the whole power of RCTs.", insight: { title: "Randomization Creates Equivalence", body: "Random assignment makes groups equivalent before treatment. Any post-treatment difference is then attributable to the intervention — not pre-existing differences between groups." }, unlocks: ["mh7"] },
      quasiExp: { fit: "partial", rep: 9, title: "⚠️ Promising but Contested", result: "Students who enrolled in a mindfulness elective improved — but critics argue: 'Motivated, lower-burnout students self-selected into the program.' The study publishes, but effect is disputed.", debrief: "Without randomization, you can't rule out self-selection. Quasi-experimental designs generate suggestive, not definitive, causal evidence.", insight: { title: "Self-Selection Confounds Non-Randomized Studies", body: "When people choose their treatment, their motivation becomes a confounder. Randomization is the only way to remove this bias." }, unlocks: ["mh7"] },
      cohort:   { fit: "poor", rep: -2, title: "✗ Describes, Doesn't Test", result: "You follow a cohort and observe who recovers. But without an intervention or control group, you can't attribute recovery to anything. Reviewers write: 'This describes natural history, not treatment effect.'", debrief: "Cohort studies describe what happens over time — they don't test the effect of an intervention. For causal claims about treatments, you need experimental designs.", insight: { title: "Observation vs. Intervention", body: "Following people over time tells you what happens, not what caused it. To test an intervention, you must introduce it under controlled conditions." }, unlocks: [] },
      survey:   { fit: "poor", rep: -3, title: "✗ Pre-existing Correlation", result: "Students who do mindfulness also report lower burnout — but this correlation existed before your study. One reviewer: 'This tells us stressed students don't meditate. We knew that.'", debrief: "Surveys can't test interventions — they describe what already exists. To make causal claims, you must introduce the intervention and compare.", insight: null, unlocks: [] },
    }
  },
  {
    id: "mh5", title: "The Policy Natural Experiment",
    question: "Did Ridgeway University's 2021 'reasonable workload' policy reduce burnout incidence?",
    layer: "test", requires: ["mh3"], pos: { col: 3, row: 2 },
    outcomes: {
      quasiExp:    { fit: "strong", rep: 18, title: "🔥 Policy Evidence", result: "Pre-post data with a comparison university as control reveals a 22% reduction in burnout incidence post-policy. The provincial Ministry of Advanced Education requests a meeting with your team.", debrief: "A quasi-experimental design was the correct choice — you cannot randomize a university-wide policy. Using a comparison site controls for secular trends. This is exactly right for policy evaluation.", insight: { title: "When RCTs Are Impossible, Natural Experiments Fill the Gap", body: "Policies and system-level interventions can't be randomized. A comparison group transforms a before-after study into something approaching experimental rigor." }, unlocks: ["mh7"] },
      rct:         { fit: "poor",  rep: -5, title: "✗ Impossible to Randomize", result: "You cannot tell a university to apply its workload policy to only half its students. The design is logistically incoherent. Four months are wasted.", debrief: "Some interventions cannot be randomized — entire universities, whole communities, national policies. Quasi-experimental designs exist precisely for these situations.", insight: { title: "Sometimes RCTs Are Impossible", body: "Ethical and logistical constraints often rule out randomization. Quasi-experimental designs with comparison groups are the appropriate alternative for system-level interventions." }, unlocks: [] },
      cohort:      { fit: "partial", rep: 6, title: "⚠️ No Comparison Group", result: "Burnout rates decline post-policy in your cohort — but without a comparison university, you can't rule out that it was simply a less stressful year sector-wide.", debrief: "Without a comparison group, you can't separate the policy effect from other time trends. Adding a comparison site would have substantially strengthened this.", insight: null, unlocks: ["mh7"] },
      survey:      { fit: "poor",  rep: -3, title: "✗ No Baseline", result: "Your survey shows current burnout rates — but without a pre-policy measurement, you have nothing to compare. A cross-section cannot evaluate change over time.", debrief: "To evaluate a policy change, you need before-and-after data. Cross-sectional surveys are snapshots — useless for evaluating change.", insight: { title: "Evaluating Change Requires Longitudinal Design", body: "A snapshot cannot tell you if things got better. Policy evaluation requires measurement before and after, ideally with a comparison group." }, unlocks: [] },
    }
  },
  {
    id: "mh6", title: "Cortisol as a Biomarker",
    question: "Can cortisol levels predict burnout onset before students consciously recognize it?",
    layer: "test", requires: ["mh3"], pos: { col: 4, row: 2 },
    isDeadEnd: true,
    outcomes: {
      cohort:      { fit: "strong", rep: 5, title: "☠️ Dead End Discovered", result: "200 students, 6 cortisol measurements each. Associations with burnout are weak and inconsistent. Two independent replication attempts also fail. The cortisol hypothesis is formally abandoned.", debrief: "The cohort design was correct for a biomarker prediction question. But the biomarker itself was not valid — cortisol responds to acute stress, not chronic burnout. This is real science.", insight: { title: "Null Results Are Real Results", body: "Ruling out a hypothesis has genuine scientific value. The field now knows not to pursue cortisol as a burnout biomarker — saving future researchers enormous wasted effort. Publish your null." }, unlocks: [] },
      rct:         { fit: "poor", rep: -3, title: "✗ Wrong Design", result: "You cannot randomize cortisol levels. This is a prediction question requiring an observational design, not an experimental one.", debrief: "Biomarker prediction questions require observational designs — measure the marker, follow people, observe outcomes. Experimental designs are for interventions.", insight: null, unlocks: [] },
      survey:      { fit: "poor", rep: -2, title: "✗ Can't Survey Cortisol", result: "Cortisol is a physiological measurement. It cannot be captured with a questionnaire. The study never launches.", debrief: "Always match measurement tool to what you're actually measuring. Self-report cannot capture biological markers.", insight: null, unlocks: [] },
    }
  },
  {
    id: "mh7", title: "The Definitive Review",
    question: "Across the full body of published evidence, what are the most effective strategies for preventing and treating student burnout?",
    layer: "synthesize", requires: ["mh4","mh5"], requiresEither: true, pos: { col: 2, row: 3 },
    isCapstone: true,
    outcomes: {
      systematicReview: { fit: "strong", rep: 25, title: "🏆 Field-Defining", result: "Your systematic review synthesizes 34 studies from 12 countries. Three evidence-based recommendations emerge: mindfulness, workload policy, and mentorship quality. The paper becomes the most-cited in the field.", debrief: "Systematic reviews require a mature body of evidence. You built that body — layer by layer. This capstone study was only possible because of every study that came before it.", insight: { title: "Synthesis Requires Foundation", body: "You can only write a meaningful systematic review after the exploratory, descriptive, and experimental work is done. The pyramid is real — each layer enables the next." }, unlocks: [] },
      metaAnalysis:     { fit: "strong", rep: 22, title: "🏆 Quantitative Synthesis", result: "Pooling data from 18 experimental studies, you calculate a combined effect size (d = 0.58, 95% CI 0.41–0.75). This precision becomes the foundation for clinical guidelines across three provinces.", debrief: "Meta-analysis reduces uncertainty by pooling studies. Your lab's experimental evidence was essential raw material. The combined estimate is more reliable than any single study.", insight: { title: "Meta-Analysis Increases Precision", body: "Individual studies are often underpowered. Pooling their data produces a more precise estimate — reducing the confidence interval and resolving apparent conflicts between studies." }, unlocks: [] },
      survey:           { fit: "poor", rep: -3, title: "✗ More Data, Not Synthesis", result: "Another survey adds noise, not synthesis. Reviewers ask why you're generating primary data when dozens of studies already exist waiting to be synthesized.", debrief: "At the synthesis layer, new primary studies add diminishing value. The contribution at this stage is integration of existing evidence, not more data collection.", insight: { title: "Know When to Synthesize", body: "As a field matures, synthesis becomes more valuable than new primary data. Systematic reviews and meta-analyses are the highest-level epistemic contribution." }, unlocks: [] },
      rct:              { fit: "partial", rep: 5, title: "⚠️ Confirmatory but Incremental", result: "You run another RCT confirming prior findings. It publishes in a second-tier journal. Reviewers write: 'The authors have confirmed what three prior RCTs already established.'", debrief: "More RCTs add diminishing value once several exist. A meta-analysis of existing trials would have answered the same question more efficiently — and with greater precision.", insight: null, unlocks: [] },
    }
  },
];

const DOMAIN_DATA = {
  mentalHealth: {
    id: "mentalHealth", name: "Mental Health", icon: "🧠", tagline: "The Burnout Crisis",
    intro: "Something is wrong at Ridgeway University. Dropout is up. Wellness centre visits have doubled. Two faculty have raised formal concerns. Your lab has secured $120K in seed funding. Where do you begin?",
    nodes: MH_NODES,
    gridCols: 5, gridRows: 4,
  }
};

const ALL_DOMAINS = [
  { id: "mentalHealth", name: "Mental Health", icon: "🧠", tagline: "The Burnout Crisis", unlockRep: 0 },
  { id: "envHealth",    name: "Environmental Health", icon: "🌿", tagline: "Industrial Exposure", unlockRep: 80 },
  { id: "education",   name: "Education Research", icon: "📐", tagline: "Active Learning", unlockRep: 130 },
  { id: "clinical",    name: "Clinical Medicine", icon: "💊", tagline: "Chronic Pain Trial", unlockRep: 200 },
];

const TEAM_INIT = [
  { id: "q", name: "Dr. Yuen", role: "Qualitative Expert", icon: "🔍", specialty: "qualitative", hired: true },
  { id: "s", name: "Dr. Patel", role: "Biostatistician",   icon: "📈", specialty: "quantitative", hired: true },
  { id: "c", name: "Dr. Okonkwo", role: "Clinical Trialist", icon: "🧪", specialty: "clinical", hired: false, cost: 45 },
  { id: "y", name: "Dr. Novak",   role: "Synthesis Lead",   icon: "📚", specialty: "synthesis",  hired: false, cost: 38 },
];

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

const COL_W = 148, ROW_H = 130, NODE_W = 132, NODE_H = 76;
const nodeCenter = (pos) => ({ x: pos.col * COL_W + COL_W / 2, y: pos.row * ROW_H + ROW_H / 2 });

function nodeStatus(node, completed, team) {
  if (completed[node.id]) return completed[node.id].fit === "poor" && !node.isDeadEnd ? "failed" : node.isDeadEnd && completed[node.id] ? "deadEnd" : completed[node.id].fit === "strong" ? "strong" : "partial";
  const teamOk = true; // check separately
  if (node.requires.length === 0) return "available";
  const met = node.requiresEither
    ? node.requires.some(r => completed[r])
    : node.requires.every(r => completed[r]);
  return met ? "available" : "locked";
}

function methodAvailable(methodId, team) {
  const spec = METHODS[methodId]?.specialty;
  return team.some(m => m.hired && m.specialty === spec);
}

// ═══════════════════════════════════════════════════════════════
// CSS INJECTION
// ═══════════════════════════════════════════════════════════════

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=JetBrains+Mono:wght@400;500;700&display=swap');
:root {
  --bg: #090C14; --card: #0E1420; --card2: #131B2A; --border: #1C2740;
  --border2: #253350; --text: #D4CEBD; --muted: #6B7A96; --faint: #2A3550;
  --explore: #D4943A; --describe: #29AAAA; --test: #9465D4; --synth: #38C46E;
  --danger: #D44A3A; --warn: #D4C03A;
  font-family: 'JetBrains Mono', monospace;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text); }
.serif { font-family: 'DM Serif Display', serif; }
.game-wrap { min-height: 100vh; background: var(--bg); padding: 0; }
.hud { display: flex; align-items: center; gap: 12px; padding: 10px 16px; background: var(--card); border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.hud-title { font-size: 13px; font-weight: 700; color: var(--text); letter-spacing: .08em; flex:1; min-width:100px; }
.hud-res { display: flex; align-items: center; gap: 6px; background: var(--card2); border: 1px solid var(--border); border-radius: 4px; padding: 5px 10px; font-size: 11px; }
.hud-res-val { font-weight: 700; font-size: 13px; }
.hud-btn { background: var(--faint); border: 1px solid var(--border2); color: var(--text); border-radius: 4px; padding: 6px 12px; font-size: 11px; cursor: pointer; font-family: inherit; letter-spacing: .05em; }
.hud-btn:hover { background: var(--border2); }
.rep-bar { display: flex; align-items: center; gap: 6px; font-size: 11px; }
.rep-track { width: 80px; height: 5px; background: var(--faint); border-radius: 3px; overflow: hidden; }
.rep-fill { height: 100%; background: linear-gradient(90deg, var(--explore), var(--synth)); border-radius: 3px; transition: width .5s; }
/* Domain Select */
.domain-screen { display: flex; flex-direction: column; align-items: center; padding: 40px 20px; min-height: 100vh; }
.domain-hero { text-align: center; margin-bottom: 40px; }
.domain-hero h1 { font-family: 'DM Serif Display', serif; font-size: 38px; color: var(--text); line-height: 1.1; }
.domain-hero p { color: var(--muted); font-size: 12px; margin-top: 8px; letter-spacing: .12em; }
.domain-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; max-width: 540px; width: 100%; }
.domain-card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 20px; cursor: pointer; transition: all .2s; position: relative; overflow: hidden; }
.domain-card.unlocked:hover { border-color: var(--border2); background: var(--card2); transform: translateY(-2px); }
.domain-card.locked { opacity: .45; cursor: not-allowed; }
.domain-card .d-icon { font-size: 28px; margin-bottom: 8px; }
.domain-card .d-name { font-size: 14px; font-weight: 700; color: var(--text); }
.domain-card .d-tag { font-size: 11px; color: var(--muted); margin-top: 3px; }
.domain-card .d-lock { font-size: 10px; color: var(--danger); margin-top: 6px; }
/* Tree */
.tree-screen { padding: 0; }
.intro-banner { background: var(--card2); border-bottom: 1px solid var(--border); padding: 14px 20px; }
.intro-text { font-family: 'DM Serif Display', serif; font-size: 15px; font-style: italic; color: var(--text); line-height: 1.6; max-width: 700px; }
.tree-layout { display: flex; gap: 0; }
.tree-canvas-wrap { flex: 1; overflow-x: auto; padding: 20px; }
.tree-canvas { position: relative; }
.tree-svg { position: absolute; top: 0; left: 0; pointer-events: none; }
.tree-node { position: absolute; cursor: pointer; transition: all .2s; }
.tree-node .tn-card { width: ${NODE_W}px; height: ${NODE_H}px; border-radius: 6px; border: 1.5px solid var(--border); background: var(--card); padding: 8px 10px; display: flex; flex-direction: column; justify-content: space-between; transition: all .2s; }
.tree-node.available .tn-card:hover { transform: scale(1.04); box-shadow: 0 0 16px -4px rgba(255,255,255,.1); }
.tree-node.locked .tn-card { opacity: .35; cursor: not-allowed; }
.tn-layer { font-size: 8px; font-weight: 700; letter-spacing: .12em; }
.tn-title { font-size: 11px; font-weight: 600; color: var(--text); line-height: 1.3; }
.tn-status { font-size: 9px; font-weight: 600; letter-spacing: .06em; }
/* Layer legend */
.layer-legend { background: var(--card); border-left: 1px solid var(--border); padding: 16px 12px; width: 140px; flex-shrink: 0; display: flex; flex-direction: column; gap: 10px; }
.legend-item { font-size: 10px; }
.legend-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; margin-right: 5px; }
/* Study Modal */
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,.75); z-index: 100; display: flex; align-items: flex-end; justify-content: center; }
.modal { background: var(--card); border: 1px solid var(--border2); border-radius: 12px 12px 0 0; width: 100%; max-width: 680px; max-height: 88vh; overflow-y: auto; padding: 24px 20px; animation: slideUp .25s ease; }
@keyframes slideUp { from { transform: translateY(40px); opacity:0; } to { transform: translateY(0); opacity:1; } }
.modal-layer { font-size: 9px; font-weight: 700; letter-spacing: .15em; margin-bottom: 4px; }
.modal-title { font-family: 'DM Serif Display', serif; font-size: 22px; color: var(--text); line-height: 1.2; margin-bottom: 10px; }
.modal-q { font-size: 13px; font-style: italic; color: var(--muted); line-height: 1.6; border-left: 2px solid var(--border2); padding-left: 12px; margin-bottom: 20px; }
.method-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.method-card { background: var(--card2); border: 1.5px solid var(--border); border-radius: 6px; padding: 12px; cursor: pointer; transition: all .15s; position: relative; }
.method-card:hover { border-color: var(--border2); }
.method-card.selected { border-color: var(--text); background: var(--faint); }
.method-card.disabled { opacity: .3; cursor: not-allowed; }
.mc-head { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.mc-icon { font-size: 16px; }
.mc-name { font-size: 11px; font-weight: 700; color: var(--text); line-height: 1.2; }
.mc-blurb { font-size: 10px; color: var(--muted); line-height: 1.4; margin-bottom: 8px; }
.mc-costs { display: flex; gap: 8px; flex-wrap: wrap; }
.mc-cost { font-size: 9px; color: var(--muted); background: var(--faint); border-radius: 3px; padding: 2px 5px; }
.mc-locked-badge { font-size: 9px; color: var(--danger); font-weight: 600; margin-top: 4px; }
.mc-strength { font-size: 9px; color: var(--synth); margin-top: 4px; }
.mc-limit { font-size: 9px; color: var(--warn); margin-top: 2px; }
.run-row { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
.run-btn { background: var(--text); color: var(--bg); border: none; border-radius: 5px; padding: 11px 24px; font-size: 13px; font-weight: 700; font-family: inherit; cursor: pointer; letter-spacing: .05em; transition: opacity .15s; }
.run-btn:disabled { opacity: .3; cursor: not-allowed; }
.close-btn { background: none; border: none; color: var(--muted); font-size: 20px; cursor: pointer; padding: 0 4px; line-height: 1; }
/* Running anim */
.running-screen { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 200px; gap: 16px; }
.running-dots { display: flex; gap: 6px; }
.running-dots span { width: 8px; height: 8px; border-radius: 50%; background: var(--muted); animation: blink 1.2s infinite; }
.running-dots span:nth-child(2) { animation-delay: .2s; }
.running-dots span:nth-child(3) { animation-delay: .4s; }
@keyframes blink { 0%,80%,100% { opacity:.2; } 40% { opacity:1; } }
/* Results */
.result-fit { display: inline-block; font-size: 9px; font-weight: 700; letter-spacing: .12em; border-radius: 3px; padding: 3px 8px; margin-bottom: 12px; }
.result-title { font-family: 'DM Serif Display', serif; font-size: 24px; margin-bottom: 12px; line-height: 1.2; }
.result-narrative { font-size: 14px; font-style: italic; color: var(--text); line-height: 1.7; margin-bottom: 16px; border-left: 2px solid var(--border2); padding-left: 14px; }
.debrief-box { background: var(--card2); border: 1px solid var(--border2); border-radius: 6px; padding: 14px; margin-bottom: 14px; }
.debrief-label { font-size: 9px; font-weight: 700; letter-spacing: .12em; color: var(--muted); margin-bottom: 6px; }
.debrief-text { font-size: 12px; line-height: 1.65; color: var(--text); }
.insight-box { background: var(--faint); border: 1px solid var(--border2); border-radius: 6px; padding: 14px; margin-bottom: 16px; }
.insight-label { font-size: 9px; font-weight: 700; letter-spacing: .12em; color: var(--explore); margin-bottom: 4px; }
.insight-title { font-size: 13px; font-weight: 700; color: var(--text); margin-bottom: 4px; }
.insight-body { font-size: 11px; color: var(--muted); line-height: 1.6; }
.rep-delta { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 16px; }
.rep-delta-val { font-size: 16px; font-weight: 700; }
/* Insights panel */
.insights-panel { background: var(--card); border-left: 1px solid var(--border); width: 300px; flex-shrink: 0; padding: 16px 14px; max-height: calc(100vh - 50px); overflow-y: auto; }
.insights-panel h3 { font-size: 11px; font-weight: 700; letter-spacing: .12em; color: var(--muted); margin-bottom: 14px; }
.insight-item { background: var(--card2); border: 1px solid var(--border); border-radius: 5px; padding: 10px; margin-bottom: 8px; }
.insight-item-title { font-size: 11px; font-weight: 700; color: var(--text); margin-bottom: 4px; }
.insight-item-body { font-size: 10px; color: var(--muted); line-height: 1.5; }
/* Completed node banner */
.node-complete-badge { position: absolute; top: -1px; right: -1px; font-size: 8px; font-weight: 700; padding: 2px 5px; border-radius: 0 5px 0 4px; letter-spacing: .06em; }
/* Game complete */
.complete-screen { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; text-align: center; }
.complete-screen h1 { font-family: 'DM Serif Display', serif; font-size: 42px; margin-bottom: 12px; }
.complete-screen p { color: var(--muted); font-size: 13px; max-width: 440px; line-height: 1.7; }
`;

// ═══════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════

function DomainSelect({ onSelect, rep }) {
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
              {locked && <div className="d-lock">🔒 Requires {d.unlockRep} reputation</div>}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 24, fontSize: 11, color: "var(--muted)", textAlign: "center", maxWidth: 400, lineHeight: 1.6 }}>
        Your lab's reputation unlocks new domains. Build evidence layer by layer — Explore → Describe → Test → Synthesize.
      </div>
    </div>
  );
}

function HUD({ domain, resources, rep, onShowInsights, insightCount, onHire, onGrant, team }) {
  const maxRep = 250;
  return (
    <div className="hud">
      <div className="hud-title">{domain?.icon} {domain?.name} · {domain?.tagline}</div>
      <div className="hud-res">
        <span>💰</span>
        <span className="hud-res-val" style={{ color: resources.funding < 20 ? "var(--danger)" : "var(--text)" }}>
          ${resources.funding}K
        </span>
      </div>
      <div className="hud-res">
        <span>⏳</span>
        <span className="hud-res-val">{resources.time} seasons</span>
      </div>
      <div className="rep-bar">
        <span style={{ fontSize: 10, color: "var(--muted)" }}>REP</span>
        <div className="rep-track"><div className="rep-fill" style={{ width: `${Math.min(100, (rep / maxRep) * 100)}%` }} /></div>
        <span style={{ fontSize: 11, fontWeight: 700 }}>{rep}</span>
      </div>
      {resources.funding < 25 && (
        <button className="hud-btn" style={{ color: "var(--synth)", borderColor: "var(--synth)" }} onClick={onGrant}>
          Apply for Grant (+$40K)
        </button>
      )}
      <button className="hud-btn" onClick={onHire}>Team ({team.filter(t=>t.hired).length}/{team.length})</button>
      <button className="hud-btn" onClick={onShowInsights}>
        📖 Insights {insightCount > 0 && `(${insightCount})`}
      </button>
    </div>
  );
}

function TreeCanvas({ domain, completed, onSelectNode }) {
  const nodes = domain.nodes;
  const canvasW = (domain.gridCols) * COL_W + 20;
  const canvasH = (domain.gridRows) * ROW_H + 20;

  const getNodeColor = (node) => {
    const s = nodeStatus(node, completed);
    if (s === "locked") return "var(--border)";
    if (s === "available") return LAYER[node.layer].color;
    if (s === "deadEnd") return "var(--danger)";
    if (s === "failed") return "#554";
    if (s === "strong") return LAYER[node.layer].color;
    return LAYER[node.layer].dim;
  };

  const getStatusLabel = (node) => {
    const s = nodeStatus(node, completed);
    if (s === "locked") return "LOCKED";
    if (s === "available") return "AVAILABLE";
    if (s === "deadEnd") return "DEAD END";
    if (s === "failed") return "INCONCLUSIVE";
    if (s === "strong") return "COMPLETE ✓";
    return "PARTIAL ~";
  };

  // Build edges
  const edges = [];
  nodes.forEach(node => {
    node.requires.forEach(req => {
      const parent = nodes.find(n => n.id === req);
      if (parent) {
        const pc = nodeCenter(parent.pos);
        const cc = nodeCenter(node.pos);
        const pStatus = nodeStatus(parent, completed);
        const active = pStatus !== "locked" && pStatus !== "available";
        edges.push({ x1: pc.x, y1: pc.y + NODE_H / 2, x2: cc.x, y2: cc.y - NODE_H / 2, active });
      }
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
              strokeDasharray={e.active ? "none" : "4 4"} />
          ))}
        </svg>
        {nodes.map(node => {
          const c = nodeCenter(node.pos);
          const s = nodeStatus(node, completed);
          const color = getNodeColor(node);
          const statusLabel = getStatusLabel(node);
          const clickable = s === "available";
          return (
            <div key={node.id} className={`tree-node ${s}`}
              style={{ left: c.x - NODE_W / 2, top: c.y - NODE_H / 2, width: NODE_W, height: NODE_H }}
              onClick={() => clickable && onSelectNode(node)}>
              <div className="tn-card" style={{ borderColor: s !== "locked" ? color : undefined, background: s === "available" ? `${LAYER[node.layer].bg}` : undefined }}>
                {s !== "locked" && s !== "available" && (
                  <div className="node-complete-badge" style={{ background: color, color: "#000" }}>
                    {s === "deadEnd" ? "✗ DEAD END" : s === "strong" ? "✓ DONE" : "~ DONE"}
                  </div>
                )}
                <div className="tn-layer" style={{ color }}>{LAYER[node.layer].label}</div>
                <div className="tn-title">{node.title}</div>
                <div className="tn-status" style={{ color: s === "available" ? color : "var(--muted)" }}>{statusLabel}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StudyModal({ node, team, resources, onRun, onClose }) {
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
      <div className="overlay" onClick={(e) => e.target === e.currentTarget && null}>
        <div className="modal" style={{ textAlign: "center", minHeight: 260 }}>
          <div className="running-screen">
            <div style={{ fontSize: 32 }}>{m.icon}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", letterSpacing: ".1em" }}>RUNNING {m.name.toUpperCase()}</div>
            <div className="running-dots"><span/><span/><span/></div>
            <div style={{ fontSize: 11, color: "var(--muted)", maxWidth: 320, lineHeight: 1.6, fontStyle: "italic" }}>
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
            <div style={{ fontSize: 13, color: "var(--muted)" }}>{outcome.methodIcon} {outcome.methodName}</div>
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
            <span style={{ color: "var(--muted)", fontSize: 11 }}>REPUTATION</span>
            <span className="rep-delta-val" style={{ color: repColor }}>{outcome.rep > 0 ? `+${outcome.rep}` : outcome.rep}</span>
            {outcome.unlocks?.length > 0 && <span style={{ fontSize: 10, color: "var(--synth)" }}>→ {outcome.unlocks.length} new node{outcome.unlocks.length > 1 ? "s" : ""} unlocked</span>}
          </div>
          <button className="run-btn" onClick={() => onClose(outcome)}>Continue Research →</button>
        </div>
      </div>
    );
  }

  // Pick phase
  const selectedMethod = selected ? METHODS[selected] : null;
  const canRun = selected && methodAvailable(selected, team) && resources.funding >= (selectedMethod?.cost || 0);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose(null)}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <div className="modal-layer" style={{ color: layerColor }}>{LAYER[node.layer].label} LAYER · {LAYER[node.layer].q}</div>
          <button className="close-btn" onClick={() => onClose(null)}>×</button>
        </div>
        <div className="modal-title serif">{node.title}</div>
        <div className="modal-q">{node.question}</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 12, letterSpacing: ".06em" }}>SELECT A RESEARCH METHOD</div>
        <div className="method-grid">
          {availableMethods.map(mId => {
            const m = METHODS[mId];
            if (!m) return null;
            const available = methodAvailable(mId, team);
            const affordable = resources.funding >= m.cost;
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
                  <span className="mc-cost">💰 ${m.cost}K</span>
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
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            {selected && methodAvailable(selected, team) ? `Will cost $${METHODS[selected].cost}K · ${METHODS[selected].time} seasons` : "Select a method to proceed"}
          </div>
          <button className="run-btn" disabled={!canRun} onClick={runStudy}>Run Study →</button>
        </div>
      </div>
    </div>
  );
}

function TeamModal({ team, funding, onHire, onClose }) {
  const specialtyColors = { qualitative: "var(--explore)", quantitative: "var(--describe)", clinical: "var(--test)", synthesis: "var(--synth)" };
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>LAB TEAM</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 16, lineHeight: 1.6 }}>
          Methods are locked until you have a team member with the matching specialty. Hire specialists to expand your methodological toolkit.
        </div>
        {team.map(m => (
          <div key={m.id} style={{ background: "var(--card2)", border: "1px solid var(--border)", borderRadius: 6, padding: "12px 14px", marginBottom: 10, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 24 }}>{m.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{m.name}</div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{m.role}</div>
              <div style={{ fontSize: 9, fontWeight: 700, color: specialtyColors[m.specialty], letterSpacing: ".1em", marginTop: 3 }}>
                {m.specialty.toUpperCase()} METHODS
              </div>
            </div>
            {m.hired ? (
              <div style={{ fontSize: 11, color: "var(--synth)", fontWeight: 700 }}>HIRED ✓</div>
            ) : (
              <button className="run-btn" style={{ fontSize: 11, padding: "7px 14px", background: funding >= m.cost ? "var(--text)" : "var(--faint)", cursor: funding >= m.cost ? "pointer" : "not-allowed" }}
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

function InsightsModal({ insights, onClose }) {
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>📖 METHODOLOGICAL INSIGHTS</div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        {insights.length === 0 ? (
          <div style={{ color: "var(--muted)", fontSize: 12, fontStyle: "italic", textAlign: "center", padding: "30px 0" }}>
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

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════

export default function ResearchLabGame() {
  const [screen, setScreen] = useState("domain-select");
  const [domainId, setDomainId] = useState(null);
  const [resources, setResources] = useState({ funding: 120, time: 14 });
  const [rep, setRep] = useState(0);
  const [completed, setCompleted] = useState({});
  const [team, setTeam] = useState(TEAM_INIT);
  const [activeNode, setActiveNode] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [insights, setInsights] = useState([]);
  const [gameComplete, setGameComplete] = useState(false);

  const domain = domainId ? DOMAIN_DATA[domainId] : null;

  const startDomain = (id) => {
    setDomainId(id);
    setScreen("playing");
    setCompleted({});
  };

  const handleStudyComplete = (outcome) => {
    if (!outcome || !activeNode) { setActiveNode(null); return; }
    const node = activeNode;
    // Deduct resources
    const m = METHODS[outcome.method];
    setResources(r => ({ funding: r.funding - m.cost, time: r.time - m.time }));
    // Update rep
    setRep(r => Math.max(0, r + outcome.rep));
    // Mark node complete
    setCompleted(c => ({ ...c, [node.id]: { ...outcome, nodeId: node.id } }));
    // Collect insight
    if (outcome.insight) {
      setInsights(ins => {
        if (ins.find(i => i.title === outcome.insight.title)) return ins;
        return [...ins, outcome.insight];
      });
    }
    // Check if capstone complete
    if (node.isCapstone && (outcome.fit === "strong" || outcome.fit === "partial")) {
      setTimeout(() => setGameComplete(true), 400);
    }
    setActiveNode(null);
  };

  const handleGrant = () => {
    setResources(r => ({ ...r, funding: r.funding + 40, time: r.time - 1 }));
  };

  const handleHire = (memberId) => {
    const member = team.find(m => m.id === memberId);
    if (!member || member.hired || resources.funding < member.cost) return;
    setResources(r => ({ ...r, funding: r.funding - member.cost }));
    setTeam(t => t.map(m => m.id === memberId ? { ...m, hired: true } : m));
    setShowTeam(false);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="game-wrap">
        {screen === "domain-select" && (
          <DomainSelect onSelect={startDomain} rep={rep} />
        )}
        {screen === "playing" && domain && !gameComplete && (
          <>
            <HUD domain={domain} resources={resources} rep={rep}
              onShowInsights={() => setShowInsights(true)}
              insightCount={insights.length}
              onHire={() => setShowTeam(true)}
              onGrant={handleGrant}
              team={team} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div className="intro-banner">
                <div className="intro-text">{domain.intro}</div>
                <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                  {Object.entries(LAYER).map(([k, v]) => (
                    <div key={k} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: v.color }} />
                      <span style={{ color: v.color, fontWeight: 700 }}>{v.label}</span>
                      <span style={{ color: "var(--muted)" }}>— {v.q}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex" }}>
                <TreeCanvas domain={domain} completed={completed} onSelectNode={setActiveNode} />
                {insights.length > 0 && (
                  <div className="insights-panel" style={{ display: "none" }} />
                )}
              </div>
            </div>
            {activeNode && (
              <StudyModal node={activeNode} team={team} resources={resources}
                onRun={() => {}} onClose={handleStudyComplete} />
            )}
            {showInsights && <InsightsModal insights={insights} onClose={() => setShowInsights(false)} />}
            {showTeam && <TeamModal team={team} funding={resources.funding} onHire={handleHire} onClose={() => setShowTeam(false)} />}
          </>
        )}
        {gameComplete && (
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
              Insights collected: {insights.length} · Studies completed: {Object.keys(completed).length}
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
            <button className="run-btn" onClick={() => { setGameComplete(false); setScreen("domain-select"); setCompleted({}); setRep(r => r); }}>
              Return to Lab →
            </button>
          </div>
        )}
      </div>
    </>
  );
}
