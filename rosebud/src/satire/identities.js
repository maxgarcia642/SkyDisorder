// SkyDisorder — Who the player turned out to be: political identities and the closing ceremony.

// ── CS-7: POLITICAL IDENTITY TABLE ──────────────────────────────────────────
// Each entry: { id, title, color, desc, match(top, bottom, ledger) }
// match receives: top = highest-standing faction key,
//                 bottom = lowest-standing faction key,
//                 ledger = the full standings object.
// Entries are tested in order; first match wins.
const IDENTITY_TABLE = [];

IDENTITY_TABLE.push({
  id: 'identity_triply_damned',
  title: 'The Multi-Front Disaster',
  color: '#b22222',
  desc: "Thou hast achieved Blood Feuds with three or more factions at once. This is not coalition-building so much as a civic arson spree. The Committee has called it unsustainable. The crowd has called it memorable.",
  match: (top, bottom, s) => Object.values(s).filter(v => v <= COLLAPSE_THRESHOLD).length >= 3
});

IDENTITY_TABLE.push({
  id: 'identity_bipartisan_menace',
  title: 'Patron Saint of Mixed Signals',
  color: '#d18b2f',
  desc: "Two or more factions adore thee, and at least two others would gladly key thy carriage. Thou hast mistaken contradiction for strategy and, against all known rules of governance, it appears to have worked for a while.",
  match: (top, bottom, s) => Object.values(s).filter(v => v >= 60).length >= 2 && Object.values(s).filter(v => v <= COLLAPSE_THRESHOLD).length >= 2
});

IDENTITY_TABLE.push({
  id: 'identity_dual_patron',
  title: 'Patron of Two Houses',
  color: '#c8a84b',
  desc: "Thou hast achieved Patron standing with two or more factions. This is politically incoherent, diplomatically bewildering, and statistically improbable. The Architect's footnote 12 is simply an ellipsis.",
  match: (top, bottom, s) => Object.values(s).filter(v => v >= 60).length >= 2
});

IDENTITY_TABLE.push({
  id: 'identity_median_specter',
  title: 'The Most Poll-Tested Person Alive',
  color: '#8a8a8a',
  desc: "No faction loves thee enough to brag, and none hates thee enough to organize. Thou hast optimized thyself into a focus-group fog: safe, plausible, and impossible to remember five minutes after the catered lunch ends.",
  match: (top, bottom, s) => Object.values(s).every(v => v >= 35 && v <= 55)
});

IDENTITY_TABLE.push({
  id: 'identity_native_patron',
  title: 'The Honorary Local',
  color: '#3a8f5d',
  desc: "Goodwife Henrietta poured thee tea, twice. Thou camest as a transplant and leavest as something rarer: trusted. Vastcart now describes thee as 'community-forward,' which is how empires say they have lost.",
  match: (top, bottom, s) => top === 'NativeHollows' && bottom === 'Vastcart' && s.NativeHollows >= 60
});

IDENTITY_TABLE.push({
  id: 'identity_local_champion',
  title: "Goodwife Henrietta's Endorsed Founder",
  color: '#4ca26b',
  desc: "The hollows have kept thy name. Thou didst not disrupt the community, which in Quillhaven qualifies as both virtue and sorcery. Several founders are studying thee now like a failed monetization opportunity.",
  match: (top, bottom, s) => top === 'NativeHollows' && s.NativeHollows >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_vastcart_vassal',
  title: 'Vassal of the Most Serene Company',
  color: '#1a4d8f',
  desc: "The Home Office hath found thee shelf-stable. Thy smile has been approved, thy margins compressed, thy soul outsourced. The locals no longer wave; they scan.",
  match: (top, bottom, s) => top === 'Vastcart' && bottom === 'NativeHollows' && s.Vastcart >= 60
});

IDENTITY_TABLE.push({
  id: 'identity_corporate_vassal',
  title: 'Retail-Facing Serf Emeritus',
  color: '#285f9f',
  desc: "Thou hast pleased the retail empire. The lanyard is real, the dignity conditional, and the holiday pricing eternal. The Home Office calls this partnership. Historians may prefer other words.",
  match: (top, bottom, s) => top === 'Vastcart' && s.Vastcart >= 58
});

IDENTITY_TABLE.push({
  id: 'identity_forgeharvest_foreman',
  title: 'Foreman of the Throughput Gospel',
  color: '#8b4513',
  desc: "Forgeharvest hath judged thee suitably efficient. Time is poultry, poultry is margin, and margin is apparently thy denomination now. Thou movest with the confidence of one who mistakes urgency for ethics.",
  match: (top, bottom, s) => top === 'Forgeharvest' && s.Forgeharvest >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_fractional_steward',
  title: 'Steward of the Farmable Fractions',
  color: '#5a8f3a',
  desc: "Brother Tillage hath claimed thee as kin. Thou hast found a niche that is warm, largely unprofitable, and smells faintly of compost and cap tables. The dirt trusts thee more than the investors do.",
  match: (top, bottom, s) => top === 'FarmableFractions' && s.FarmableFractions >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_crow_adjunct',
  title: 'Adjunct of the Panopticon',
  color: '#2a2a3a',
  desc: "Lord Buzzwick's machines circle thee with professional warmth. Privacy has been downgraded to a luxury belief. Thou art no longer watched suspiciously; thou art watched with confidence.",
  match: (top, bottom, s) => top === 'MechanicalCrow' && s.MechanicalCrow >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_compliance_saint',
  title: 'Saint of Preemptive Paperwork',
  color: '#4a4a5a',
  desc: "Magistrate Ledger hath found thee adequately documented. Every form is filed, every filing cross-filed, every anxiety notarized. Thou hast become the sort of person an algorithm waves through with tears in its little metal eyes.",
  match: (top, bottom, s) => top === 'PredictiveCompliance' && s.PredictiveCompliance >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_hype_vessel',
  title: 'Vessel of the Cursor Spectacles',
  color: '#5d3a8f',
  desc: "The Confraternity hath elevated thee to keynote tier. Thou hast no product worth naming, no runway worth trusting, and astonishing brand energy. In several group chats, this now counts as industrial capacity.",
  match: (top, bottom, s) => top === 'CursorSpectacles' && s.CursorSpectacles >= 55 && s.NativeHollows < 30
});

IDENTITY_TABLE.push({
  id: 'identity_stealth_prophet',
  title: 'Prophet of Permanent Pre-Launch',
  color: '#8f5d3a',
  desc: "The Migratory Founders have cited thee in a newsletter nobody finished reading. Thou art spiritually pre-launch, fiscally evasive, and aesthetically overfunded. Thy product remains in stealth, where it can do the least harm and the most fundraising.",
  match: (top, bottom, s) => top === 'MigratoryFounders' && s.MigratoryFounders >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_contrarian_asset',
  title: 'Blue-Chip Contrarian Asset',
  color: '#1a1a2e',
  desc: "Coastal Shadow hath published a favorable thesis on thy existence, which is the nearest thing the Baron offers to affection. Thy failures now arrive with intellectual framing and a tasteful serif headline.",
  match: (top, bottom, s) => top === 'CoastalShadow' && s.CoastalShadow >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_algorithmic_approved',
  title: 'Pre-Approved by the Algorithmic Apothecary',
  color: '#8f8f3a',
  desc: "The Apothecary hath reviewed thy life and found it billable. The algorithm looked upon thy suffering, coded it as compliant, and offered thee a co-pay of dignity payable in installments.",
  match: (top, bottom, s) => top === 'AlgorithmicApprovals' && s.AlgorithmicApprovals >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_elaborate_loser',
  title: 'Artisan of the Elaborate Loss',
  color: '#3a8f8f',
  desc: "Sir Wastrel hath wept with pride. Thy losses were not merely losses; they were curated, plated, and presented with a note about long-term upside. The spoon hath been re-awarded. The audit team brought flowers.",
  match: (top, bottom, s) => top === 'CommitteeUnnecessarySynergy' && s.CommitteeUnnecessarySynergy >= 55
});

IDENTITY_TABLE.push({
  id: 'identity_zoned_for_disruption',
  title: 'Rezoned as a Human Externality',
  color: '#6f5631',
  desc: "Thou didst not merely disappoint the locals; thou didst become a planning document with shoes. Somewhere, a tasteful slide deck describes thy impact as redevelopment. Somewhere else, Henrietta is not impressed.",
  match: (top, bottom, s) => bottom === 'NativeHollows' && top !== 'NativeHollows'
});

IDENTITY_TABLE.push({
  id: 'identity_vendor_heretic',
  title: 'Vendor Heretic of Quillhaven',
  color: '#3b6c91',
  desc: "Vastcart likes thee least, which in certain circles is a halo. Thou hast either defended thy margins, defended thy town, or simply forgotten how to bow correctly. In any case, procurement has taken it personally.",
  match: (top, bottom, s) => bottom === 'Vastcart' && top !== 'Vastcart'
});

// Fallback identity — always safe.
const IDENTITY_TABLE_DEFAULT = {
  id: 'identity_default',
  title: "The Most Indeterminate Founder of Quillhaven",
  color: '#aaaaaa',
  desc: "Thy political position is unclear. Thou hast pleased some, displeased others, and remained perfectly ambiguous. The Architect's footnote 53 reads simply: 'Hmm.' The Committee convened to discuss this and reached no conclusion."
};

function determinePoliticalIdentity() {
  const s = st.ledger;
  const sorted = Object.entries(s).sort((a, b) => b[1] - a[1]);
  const top    = sorted[0]?.[0];
  const bottom = sorted[sorted.length - 1]?.[0];
  return IDENTITY_TABLE.find(entry => entry.match(top, bottom, s)) || IDENTITY_TABLE_DEFAULT;
}

// CS-7: computeCeremony — snapshot the full political reading at run end.
// Called by endRun() before clearRun() wipes the save, so ledger is still live.
// Result stored in st.gameOverCeremony for drawGameOver() to consume.
function computeCeremony() {
  const identity = determinePoliticalIdentity();
  const ledger   = { ...st.ledger }; // snapshot — state will be wiped by clearRun()

  const sorted   = Object.entries(ledger).sort((a, b) => b[1] - a[1]);
  const patrons  = sorted.filter(([, v]) => v >= 60).map(([k]) => FACTIONS[k]?.short || k);
  const feuds    = sorted.filter(([, v]) => v <= COLLAPSE_THRESHOLD).map(([k]) => FACTIONS[k]?.short || k);
  const topEntry = sorted[0];
  const botEntry = sorted[sorted.length - 1];
  const epilogueMilestones = EPILOGUE_MILESTONES.filter(m => m.check(st));
  const avgStrokes = st.totalStrokes / Math.max(1, st.totalHolesCleared);

  return {
    identity,
    ledger,
    patrons,
    feuds,
    topFaction:    topEntry ? (FACTIONS[topEntry[0]]?.short || topEntry[0]) : '—',
    topVal:        topEntry ? topEntry[1] : 0,
    bottomFaction: botEntry ? (FACTIONS[botEntry[0]]?.short || botEntry[0]) : '—',
    bottomVal:     botEntry ? botEntry[1] : 0,
    epilogue: {
      stats: [
        { label: 'Holes Cleared', value: `${st.totalHolesCleared}` },
        { label: 'Total Strokes', value: `${st.totalStrokes}` },
        { label: 'Avg Strokes / Hole', value: `${avgStrokes.toFixed(2)}` },
        { label: 'Final Score', value: `${Math.round(st.score).toLocaleString()}` },
        { label: 'Cash on Hand', value: `$${Math.floor(st.money).toLocaleString()}` },
        { label: 'Lifetime Wealth', value: `$${Math.floor(st.wealth + st.money).toLocaleString()}` },
        { label: 'Quarter Reached', value: `Q${st.quarter}` },
        { label: 'World Reached', value: `${st.currentWorld}` },
        { label: 'Ceremonial Spoons', value: `${st.spoonState?.count || 0}` },
        { label: 'Run Milestones', value: `${Object.keys(st.milestones || {}).length}` },
        { label: 'Patrons / Feuds', value: `${patrons.length} / ${feuds.length}` },
        { label: 'Architect Footnotes', value: `${st.footnoteState?.unlocked?.length || 0}` },
      ],
      milestones: epilogueMilestones,
      headline: epilogueMilestones.length >= 8
        ? 'Quillhaven will remember this with dangerous enthusiasm.'
        : epilogueMilestones.length >= 5
          ? 'A respectable civic wreckage, tastefully documented.'
          : epilogueMilestones.length >= 2
            ? 'The project concludes with mixed metrics and excellent posture.'
            : 'A modest ending, though still expensive to everyone involved.'
    }
  };
}

function buildPreviewCeremony() {
  const ledger = {
    Vastcart: 34,
    Forgeharvest: 48,
    MechanicalCrow: 61,
    CoastalShadow: 72,
    FarmableFractions: 67,
    PredictiveCompliance: 12,
    AlgorithmicApprovals: 28,
    CursorSpectacles: 84,
    MigratoryFounders: 58,
    NativeHollows: 76,
    CommitteeUnnecessarySynergy: 64,
  };
  const sorted = Object.entries(ledger).sort((a, b) => b[1] - a[1]);
  const patrons = sorted.filter(([, v]) => v >= 60).map(([k]) => FACTIONS[k]?.short || k);
  const feuds = sorted.filter(([, v]) => v <= COLLAPSE_THRESHOLD).map(([k]) => FACTIONS[k]?.short || k);
  const identity = IDENTITY_TABLE.find(entry => entry.match(sorted[0]?.[0], sorted[sorted.length - 1]?.[0], ledger)) || IDENTITY_TABLE_DEFAULT;
  const milestones = EPILOGUE_MILESTONES.slice(0, 8);
  return {
    identity,
    ledger,
    patrons,
    feuds,
    topFaction: FACTIONS[sorted[0][0]]?.short || sorted[0][0],
    topVal: sorted[0][1],
    bottomFaction: FACTIONS[sorted[sorted.length - 1][0]]?.short || sorted[sorted.length - 1][0],
    bottomVal: sorted[sorted.length - 1][1],
    epilogue: {
      stats: [
        { label: 'Holes Cleared', value: '29' },
        { label: 'Total Strokes', value: '94' },
        { label: 'Avg Strokes / Hole', value: '3.24' },
        { label: 'Final Score', value: '184,200' },
        { label: 'Cash on Hand', value: '$24,800' },
        { label: 'Lifetime Wealth', value: '$61,400' },
        { label: 'Quarter Reached', value: 'Q6' },
        { label: 'World Reached', value: '8' },
        { label: 'Ceremonial Spoons', value: '7' },
        { label: 'Run Milestones', value: '13' },
        { label: 'Patrons / Feuds', value: `${patrons.length} / ${feuds.length}` },
        { label: 'Architect Footnotes', value: '17' },
      ],
      milestones,
      headline: 'A respectable civic wreckage, tastefully documented.'
    }
  };
}
