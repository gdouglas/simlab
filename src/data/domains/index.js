import { MENTAL_HEALTH_DOMAIN } from './mentalHealth.js';

export const DOMAIN_DATA = {
  mentalHealth: MENTAL_HEALTH_DOMAIN,
};

export const ALL_DOMAINS = [
  { id: "mentalHealth", name: "Mental Health",        icon: "🧠", tagline: "The Burnout Crisis",      unlockRep: 0,   mandateSeasons: 14 },
  { id: "envHealth",    name: "Environmental Health", icon: "🌿", tagline: "Industrial Exposure",      unlockRep: 80,  mandateSeasons: 16 },
  { id: "education",   name: "Education Research",   icon: "📐", tagline: "Active Learning",           unlockRep: 130, mandateSeasons: 12 },
  { id: "clinical",    name: "Clinical Medicine",     icon: "💊", tagline: "Chronic Pain Trial",       unlockRep: 200, mandateSeasons: 20 },
];
