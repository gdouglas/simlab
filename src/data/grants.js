export const GRANTS = [
  {
    id: "internal",
    name: "University Internal Fund",
    icon: "🏛️",
    amount: 20,
    repReq: 0,
    repCost: 0,
    cooldownSeasons: 3,
    timeCost: 0,
    flavor: "Always available to active labs. Low value, no application overhead.",
  },
  {
    id: "sshrc",
    name: "SSHRC Insight Grant",
    icon: "🏦",
    amount: 55,
    repReq: 0,
    repCost: 0,
    cooldownSeasons: 6,
    timeCost: 1,
    flavor: "Major federal grant. Competitive round opens every 6 seasons. Application takes one season.",
  },
  {
    id: "nih",
    name: "NIH Pilot Study Grant",
    icon: "🔬",
    amount: 35,
    repReq: 30,
    repCost: 0,
    cooldownSeasons: 5,
    timeCost: 1,
    flavor: "Available to labs with established reputation (Rep ≥ 30). Application takes one season.",
  },
  {
    id: "sponsorship",
    name: "BrainRush® 'Clinically Backed' Deal",
    icon: "🥤",
    amount: 22,
    repReq: 0,
    repCost: 12,
    cooldownSeasons: 2,
    timeCost: 0,
    flavor: "A nootropic energy drink startup will feature your lab under 'Clinical Validation' on their website. They have not read your papers. They do not intend to. The $22K clears in 48 hours.",
  },
];

export const GRANT_INIT = Object.fromEntries(
  GRANTS.map(g => [g.id, -99])
);
