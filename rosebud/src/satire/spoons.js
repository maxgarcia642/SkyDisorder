// SkyDisorder — Ceremonial spoons.

// ── GP-5: CEREMONIAL SPOON ACHIEVEMENTS ───────────────────────────────────────
// Spoons are awarded by the Committee for Unnecessary Synergy at the end of a hole.
// Only one spoon is awarded at a time. The check function evaluates game state.
const CEREMONIAL_SPOONS = [
  { id: 'spoon_01', name: 'The Teaspoon of Tentative Promise', unlock: 'Complete Hole 1',
    flavor: "A spoon so small it implies the Committee isn't sure about you yet.",
    check: s => s.totalHolesCleared >= 1 },
  { id: 'spoon_02', name: 'The Muted Spork of Acceptable Performance', unlock: 'Reach Q2',
    flavor: "Awarded to founders who survive Q1. It is structurally compromised, much like your cap table.",
    check: s => s.quarter >= 2 },
  { id: 'spoon_03', name: 'The Soup Spoon of Synergistic Silence', unlock: 'Reach Q3',
    flavor: "A large, shallow spoon. Perfect for holding nothing while pretending you are busy.",
    check: s => s.quarter >= 3 },
  { id: 'spoon_04', name: 'The Dessert Spoon of Deferred Equity', unlock: 'Reach Q4',
    flavor: "It is plated in gold, but the core is entirely lead. The metaphor is intentional.",
    check: s => s.quarter >= 4 },
  { id: 'spoon_05', name: 'The Absinthe Spoon of Existential Dread', unlock: 'Reach Q5',
    flavor: "A slotted spoon. The Committee suggests you use it to filter out your bad ideas. It will take time.",
    check: s => s.quarter >= 5 },
  { id: 'spoon_06', name: 'The Ladle of Unearned Confidence', unlock: 'Decline 3 pitches in a row',
    flavor: "Large. Hollow. Ceremonially useless. Like the meeting that awarded it.",
    check: s => s.consecutiveDeclines >= 3 },
  { id: 'spoon_07', name: 'The Grapefruit Spoon of Acidic Reality', unlock: 'First Blood Feud',
    flavor: "Serrated on the edges. The Committee issues this when you first truly anger someone important.",
    check: s => Object.values(s.ledger).some(v => v <= COLLAPSE_THRESHOLD) },
  { id: 'spoon_08', name: 'The Demitasse Spoon of Diminishing Returns', unlock: 'Three Blood Feuds',
    flavor: "Very small. Very bitter. Awarded when you are fighting a war on three fronts.",
    check: s => Object.values(s.ledger).filter(v => v <= COLLAPSE_THRESHOLD).length >= 3 },
  { id: 'spoon_09', name: 'The Serving Spoon of Plausible Deniability', unlock: 'Reach Patron status',
    flavor: "A massive spoon designed to scoop up credit for things you did not do.",
    check: s => Object.values(s.ledger).some(v => v >= 60) },
  { id: 'spoon_10', name: 'The Sugar Spoon of Sweet Illusions', unlock: 'Two Patrons',
    flavor: "Awarded when you have convinced two separate factions that you are their best friend.",
    check: s => Object.values(s.ledger).filter(v => v >= 60).length >= 2 },
  { id: 'spoon_11', name: 'The Salt Spoon of Bitter Compromise', unlock: 'Three Patrons',
    flavor: "You are liked by many. The Committee assumes you stand for nothing.",
    check: s => Object.values(s.ledger).filter(v => v >= 60).length >= 3 },
  { id: 'spoon_12', name: 'The Bouillon Spoon of Concentrated Anxiety', unlock: 'Burn rate > $1000',
    flavor: "A tiny spoon used to stir an overwhelming broth of financial panic.",
    check: s => s.burnRate > 1000 },
  { id: 'spoon_13', name: 'The Marrow Spoon of Deep Extraction', unlock: 'Wealth > $20000',
    flavor: "Long and thin. Perfect for scraping the last bit of value from a dying market.",
    check: s => s.money > 20000 },
  { id: 'spoon_14', name: 'The Caviar Spoon of Unjustified Luxury', unlock: 'Hype > 80',
    flavor: "Made of mother-of-pearl, because metal taints the flavor of the hype.",
    check: s => s.hype > 80 },
  { id: 'spoon_15', name: 'The Measuring Spoon of Pedantic Compliance', unlock: 'Compliance > 80',
    flavor: "Exactly one teaspoon. Not a grain more, not a grain less. Magistrate Ledger wept upon seeing it.",
    check: s => s.compliance > 80 },
  { id: 'spoon_16', name: 'The Wooden Spoon of Abrasive Truth', unlock: 'Reputation > 80',
    flavor: "Rough, cheap, and surprisingly effective at getting the locals to like you.",
    check: s => s.reputation > 80 },
  { id: 'spoon_17', name: 'The Slotted Spoon of Failed Retention', unlock: 'Hype < 20',
    flavor: "Everything you try to hold simply falls through. The Committee offers its tepid condolences.",
    check: s => s.hype < 20 && s.totalHolesCleared > 3 },
  { id: 'spoon_18', name: 'The Grapefruit Spoon of Aggressive Reorg', unlock: 'Compliance < 20',
    flavor: "You have torn the company apart. The edges are jagged. Everyone is bleeding.",
    check: s => s.compliance < 20 && s.totalHolesCleared > 3 },
  { id: 'spoon_19', name: 'The Iced Tea Spoon of Long Runways', unlock: 'Runway > 40',
    flavor: "Extraordinarily long. You have bought yourself time. Do not waste it.",
    check: s => s.runway > 40 },
  { id: 'spoon_20', name: 'The Moka Spoon of Micro-Management', unlock: 'Runway < 5',
    flavor: "A tiny spoon for stirring up trouble when you should be looking for funding.",
    check: s => s.runway < 5 && s.totalHolesCleared > 3 },
  { id: 'spoon_21', name: 'The Olive Spoon of Pierced Illusions', unlock: 'Audit Risk > 80',
    flavor: "It has holes in it, much like your financial statements.",
    check: s => s.auditRisk > 80 },
  { id: 'spoon_22', name: 'The Grapefruit Spoon of Market Disruption', unlock: 'Audit Risk < 10, Quarter > 3',
    flavor: "You have somehow avoided the IRS. The Committee is taking notes.",
    check: s => s.auditRisk < 10 && s.quarter > 3 },
  { id: 'spoon_23', name: 'The Soup Spoon of Complete Capitulation', unlock: 'Equity < 20',
    flavor: "You own nothing, but you get to hold this spoon. Congratulations.",
    check: s => s.equity < 20 },
  { id: 'spoon_24', name: 'The Master Ladle of the Quillhaven Oligarchy', unlock: 'Reach World 8',
    flavor: "You are the machine now. You are the system. Scoop deeply.",
    check: s => s.currentWorld >= 8 },
  { id: 'spoon_25', name: 'The Great Spoon of Quillhaven Itself', unlock: 'Reach Patron with 6 factions',
    flavor: "Forged from melted-down lesser spoons. You have peaked. The Committee weeps with pride and mild resentment.",
    check: s => Object.values(s.ledger).filter(v => v >= 60).length >= 6 }
];

const SPOON_CEREMONY_COPY_BY_TIER = Object.freeze({
  common: Object.freeze({
    label: 'PROVISIONAL HONORS',
    intro: 'The Committee for Unnecessary Synergy is convened. Papers are shuffled with ceremonial gravity.',
    decree: 'For services judged provisionally adequate, the Chair permits a spoon to enter thy custody.',
    closing: 'Applause is polite, brief, and still awaiting budget approval.',
    toast: 'Toast: decent work. keep cooking.'
  }),
  uncommon: Object.freeze({
    label: 'FORMAL RECOGNITION',
    intro: 'The Committee for Unnecessary Synergy is convened. A hush is requested and, after two reminders, achieved.',
    decree: 'For meaningful contributions to the quarterly theatre, the Chair doth authorize this utensil-bearing distinction.',
    closing: 'A clerk strikes the gong with a teaspoon. Minutes shall be circulated by decree.',
    toast: 'Toast: you cooked. unfortunately, that counts now.'
  }),
  rare: Object.freeze({
    label: 'AUGUST DISTINCTION',
    intro: 'The Committee for Unnecessary Synergy is convened in full memorandum dress. A gavel that is itself a small spoon is produced.',
    decree: 'For services to ambition, optics, and outcomes nobody can quite audit, the Chair bestows this implement with measurable pomp.',
    closing: 'Mandatory applause swells with investor-grade sincerity and light legal concern.',
    toast: 'Toast: absurd win. posture accordingly.'
  }),
  epic: Object.freeze({
    label: 'HIGH CEREMONIAL OBSERVANCE',
    intro: 'The Committee for Unnecessary Synergy is convened beneath banners of compliance and sponsored light. Even Sir Wastrel rises.',
    decree: 'For exemplary service to scale, spectacle, and the profitable rearrangement of responsibility, the Chair commands that this spoon be laid upon thy record.',
    closing: 'A notary nods. A choir of middle managers describes the moment as transformational.',
    toast: 'Toast: elite nonsense. generational spooning.'
  }),
  legendary: Object.freeze({
    label: 'EXTRAORDINARY CANONIZATION',
    intro: 'The Committee for Unnecessary Synergy is convened in extraordinary session. The chandeliers tremble. The bylaws are read aloud as prophecy.',
    decree: 'For achievements so overfunded, over-certified, and spiritually over-leveraged that Quillhaven itself must pretend to approve, the Chair ordains an immortal spooning.',
    closing: 'Applause is mandatory, pre-recorded, and echoed by the city ledger until morale improves.',
    toast: 'Toast: historic behavior. touch grass, then monetize it.'
  })
});

function getSpoonCeremonyTier(spoon) {
  const num = Number(String(spoon?.id || '').split('_')[1] || 0);
  if (num >= 21) return 'legendary';
  if (num >= 16) return 'epic';
  if (num >= 11) return 'rare';
  if (num >= 6) return 'uncommon';
  return 'common';
}

function getSpoonCeremonyCopy(spoon) {
  const rarity = getSpoonCeremonyTier(spoon);
  const variant = SPOON_CEREMONY_COPY_BY_TIER[rarity] || SPOON_CEREMONY_COPY_BY_TIER.common;
  return {
    rarity,
    label: variant.label,
    intro: variant.intro,
    decree: `"${variant.decree}" intones the Chair, regarding ${spoon.name} as though it were binding law.`,
    closing: variant.closing,
    toast: variant.toast
  };
}

function checkSpoonAwards() {
  if (!st.spoonState) return null;
  // Find the first spoon whose conditions are met and which hasn't been awarded yet
  for (const spoon of CEREMONIAL_SPOONS) {
    if (!st.spoonState.awarded.includes(spoon.id) && spoon.check && spoon.check(st)) {
      return spoon;
    }
  }
  return null;
}

function triggerSpoonCeremony(spoon) {
  st.currentSpoon = spoon;
  st.prevScreen = st.screen;
  st.screen = 'spoon_ceremony';
  playSuccess(); // small triumph sound
}

function drawSpoonCeremony() {
  rect(0, 0, W, H, 'rgba(10,25,20,0.96)');
  panel(80, 56, W - 160, H - 112, '🥄 CEREMONIAL AWARD');
  const spoon = st.currentSpoon;
  if (!spoon) { onSpoonCeremonyResolved(); return; }
  const ceremony = getSpoonCeremonyCopy(spoon);
  const accent = getRarityColor(ceremony.rarity);

  txt('THE COMMITTEE FOR UNNECESSARY SYNERGY', W / 2, 92, 6, COL.gold, true);
  txt(ceremony.label, W / 2, 112, 5, accent, false);

  // Spoon Icon
  const spoonIcon = loadSprite('assets/icon_ceremonial_spoon.webp');
  if (spoonIcon.complete && spoonIcon.naturalWidth) {
    X.drawImage(spoonIcon, W / 2 - 26, 120, 52, 52);
  }

  // Spoon Name
  const nameLines = wrapLines(spoon.name.toUpperCase(), 34).slice(0, 2);
  nameLines.forEach((l, i) => txt(l, W / 2, 186 + i * 22, 10, COL.yel, true));

  const introLines = wrapLines(ceremony.intro, 56).slice(0, 3);
  const decreeLines = wrapLines(ceremony.decree, 56).slice(0, 4);
  const flavorLines = wrapLines(spoon.flavor, 56).slice(0, 3);
  const closingLines = wrapLines(ceremony.closing, 56).slice(0, 2);

  rect(104, 228, W - 208, 152, 'rgba(0,0,0,0.42)', 6, accent, 1);
  introLines.forEach((l, i) => txt(l, W / 2, 246 + i * 14, 5.5, '#d7e2ea', false));
  decreeLines.forEach((l, i) => txt(l, W / 2, 288 + i * 14, 5.5, COL.white, false));
  flavorLines.forEach((l, i) => txt(l, W / 2, 344 + i * 14, 5.5, '#b8d6c9', false));

  txt(`Awarded for: ${spoon.unlock}`, W / 2, 394, 5, '#88aacc', false);
  closingLines.forEach((l, i) => txt(l, W / 2, 412 + i * 13, 5, '#c6a86b', false));
  txt(ceremony.toast.toUpperCase(), W / 2, 446, 5, accent, false);

  drawButton(W / 2 - 90, H - 86, 180, 32, 'ACCEPT SPOON ▶', true, accent, true);
  txt('click or ENTER to continue', W / 2, H - 40, 5, '#555', false);
}

function clickSpoonCeremony(mx, my) {
  if (my > H - 120) {
    onSpoonCeremonyResolved();
  }
}

function onSpoonCeremonyResolved() {
  const spoon = st.currentSpoon;
  if (st.previewOverlay === 'spoon') {
    st.currentSpoon = null;
    st.previewOverlay = null;
    transitionTo('menu');
    playClick();
    return;
  }
  if (spoon) {
    if (!st.spoonState) st.spoonState = { awarded: [], count: 0 };
    st.spoonState.awarded.push(spoon.id);
    st.spoonState.count++;
    logStory(`[Ceremony] Awarded ${spoon.name}.`);
    playHit();
  }

  st.currentSpoon = null;
  st.screen = 'playing';

  // Only reset the ball if it hasn't already been reset
  if (st.swingPhase === 'ready' && !st.ballFlying) {
    // idle, ok
  } else {
    resetBall();
  }

  saveRun();
}
