// SkyDisorder — The Ledger of Quillhaven: standings, crises, and the overlay that shows them.

// bandOf: map a standing value to its named band
function bandOf(v) {
  return (STANDING_BANDS.find(b => v >= b.min && v <= b.max) || STANDING_BANDS[2]).name;
}

// ── FACTION CRISIS LINES ────────────────────────────────────────────────────
// One compact disgrace line per faction, fired when standing first crosses
// into Blood Feud territory (≤ COLLAPSE_THRESHOLD). Archaic Quillhaven register.
const FACTION_CRISIS_LINES = {
  Vastcart:                 "The Most Serene Company hath struck thy name from the vendor roll. The Home Office is displeased.",
  Forgeharvest:             "The Noble Order of Forgeharvest hath ceased to process thy contracts. The trucks are not coming.",
  MechanicalCrow:           "Lord Buzzwick's crows circle overhead. This is not a metaphor.",
  CoastalShadow:            "Coastal Shadow Holdings hath published a contrary position on thy existence. Entirely.",
  FarmableFractions:        "Brother Tillage hath salted the furrow. The soil rejects thee by name.",
  PredictiveCompliance:     "Magistrate Ledger hath opened a new ledger. It is titled after thee. This is not an honour.",
  AlgorithmicApprovals:     "Thy standing claim hath been denied, escalated, and then denied again, algorithmically.",
  CursorSpectacles:         "The Confraternity hath removed thee from the group chat and started a new one without thee.",
  MigratoryFounders:        "The Devotional hath quietly departed for another city. They did not mention thee in the newsletter.",
  NativeHollows:            "Goodwife Henrietta hath closed the tea room to thee. The hollows do not forget.",
  CommitteeUnnecessarySynergy: "Sir Wastrel hath convened an emergency session. The spoon hath been formally revoked."
};

// Recovery lines — fired when a faction climbs back above COLLAPSE_THRESHOLD.
const FACTION_RECOVERY_LINES = {
  Vastcart:                 "The Most Serene Company hath, cautiously, reopened the vendor file.",
  Forgeharvest:             "Forgeharvest Provisions hath resumed processing. The trucks approach.",
  MechanicalCrow:           "Lord Buzzwick's crows have returned to a neutral surveillance posture.",
  CoastalShadow:            "Coastal Shadow Holdings hath withdrawn the contrary position. For now.",
  FarmableFractions:        "Brother Tillage hath un-salted the furrow. Growth is, once again, possible.",
  PredictiveCompliance:     "Magistrate Ledger hath filed the ledger under 'Resolved, Pending Review.'",
  AlgorithmicApprovals:     "Thy standing claim hath been conditionally re-submitted for consideration.",
  CursorSpectacles:         "The Confraternity hath re-added thee to the group chat. The gifs resume.",
  MigratoryFounders:        "The Devotional hath returned from their undisclosed location and acknowledged thy existence.",
  NativeHollows:            "Goodwife Henrietta hath, with visible effort, re-opened the tea room.",
  CommitteeUnnecessarySynergy: "The Committee hath voted to table the revocation. The spoon is under review."
};

// adjustStanding: the ONLY correct way to change a faction standing.
// A change ripples once to whoever likes or hates that faction, and no further. Feuds are announced, whoever set them off.
function adjustStanding(faction, delta, opts = {}) {
  if (!Object.prototype.hasOwnProperty.call(st.ledger, faction)) return;
  const before = st.ledger[faction], now = st.ledger[faction] = clamp(before + delta, -100, 100), name = FACTIONS[faction]?.short || faction;

  if (before > COLLAPSE_THRESHOLD && now <= COLLAPSE_THRESHOLD) {
    st.ledgerCrisisActive[faction] = true; st.shake = Math.max(st.shake, 7);
    sayLine(`BLOOD FEUD with ${name}. ${FACTION_CRISIS_LINES[faction] || ''}`, COL.red); playFail();
  } else if (before <= COLLAPSE_THRESHOLD && now > COLLAPSE_THRESHOLD) {
    st.ledgerCrisisActive[faction] = false;
    sayLine(`Feud over: ${name}. ${FACTION_RECOVERY_LINES[faction] || ''}`, COL.grn); playSuccess();
  }

  if (opts.because) { st.ledgerNotes[faction] = { delta, text: `They heard about ${opts.because}.` }; return; }
  const row = FACTION_CONFLICTS[faction] || {};
  for (const other in row) { const by = Math.round(delta * row[other]); if (by) adjustStanding(other, by, { because: name }); }
  const text = pickLedgerFlavor(faction, delta); if (delta && text) { st.ledgerNotes[faction] = { delta, text }; st.ledgerLast = faction; }
}

function pickLedgerFlavor(faction, delta) {
  const flavors = LEDGER_FLAVOR_POOLS[faction] || {};
  const pool = delta > 0 ? flavors.up : flavors.down;
  if (!pool || !pool.length) return '';
  return pool[(Math.random() * pool.length) | 0];
}

function pickGatedDialogue(character, situation, factionRequirements = null) {
  const pool = DIALOGUE_POOLS[character]?.[situation];
  if (!pool || !pool.length) return null;

  if (factionRequirements) {
    const eligible = pool.filter(line => {
      if (typeof line === 'string') return true;
      if (line.requires) {
        return Object.entries(line.requires).every(([f, min]) =>
          (st.ledger[f] || 0) >= min);
      }
      return true;
    });
    if (eligible.length === 0) return typeof pool[0] === 'string' ? pool[0] : pool[0].text;
    const picked = eligible[(Math.random() * eligible.length) | 0];
    return typeof picked === 'string' ? picked : picked.text;
  }

  const picked = pool[(Math.random() * pool.length) | 0];
  return typeof picked === 'string' ? picked : picked.text;
}

// Band display config: color by band name
const BAND_COLORS = {
  'Blood Feud': '#ff3333',
  'Frosty':     '#88aacc',
  'Neutral':    '#aaaaaa',
  'Warm':       '#ffe066',
  'Patron':     '#4ade80',
};

/** What a feud with each of them costs on the course (see computeCrisisDebuff). */
const FEUD_COST = {
  Vastcart: 'a faster meter', Forgeharvest: 'shorter shots', MechanicalCrow: 'a smaller green zone', PredictiveCompliance: 'a fine after every hole',
  AlgorithmicApprovals: 'a faster meter', NativeHollows: 'a smaller green zone', CommitteeUnnecessarySynergy: 'shorter shots',
};

/** A standing as a bar: green to the right of the middle, red to the left. */
function standingBar(v, mid, y, half, high = 10) {
  rect(mid - half, y - high / 2, half * 2, high, 'rgba(0,0,0,.6)', 3);
  const long = Math.abs(clamp(v, -100, 100)) / 100 * half;
  if (long > 0.5) rect(v > 0 ? mid : mid - long, y - high / 2, long, high, v >= 60 ? '#4ade80' : v > 0 ? '#8fcfa4' : v <= COLLAPSE_THRESHOLD ? '#ff3030' : '#e08a8a', 2);
  rect(mid - 0.75, y - high / 2 - 3, 1.5, high + 6, 'rgba(255,235,180,.6)');
}
const signed = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v))}`;
/** All eleven in a column, the best on top. */
function drawStandings(ledger, x, y, wide, step) {
  Object.entries(ledger).sort((a, b) => b[1] - a[1]).forEach(([key, v], i) => {
    const at = y + i * step, name = FACTIONS[key]?.short || key; small(name, x, at, Math.min(19, wide * 0.54 / (name.length * readWide)), '#e6dcc0');
    standingBar(v, x + wide * 0.72, at, wide * 0.15, 9); small(signed(v), x + wide, at, 19, v < 0 ? '#ff9a9a' : '#9ff0b4', 'right');
  });
}

// The page over the course: all eleven, and what moved the one under the pointer last.
let ledgerPick = '';
function drawLedger() {
  UI.begin(); rect(0, 0, W, H, 'rgba(6,8,6,.82)'); plate(45, 18, 660, 524, '#c8a84b', 'rgba(24,17,8,.97)', 10);
  txt('THE LEDGER OF QUILLHAVEN', W / 2, 44, 15, '#e6c766'); small('At −60 a faction declares a feud, and that costs thee on the course. Patrons stand at +60.', W / 2, 68, 17, '#c4b083', 'center');
  const x = 60, wide = 630, high = 33.5; let told = FACTIONS[ledgerPick] ? ledgerPick : st.ledgerLast;
  Object.keys(FACTIONS).forEach((key, i) => {
    const f = FACTIONS[key], v = st.ledger[key] || 0, band = bandOf(v), y = 84 + i * high, mid = y + high / 2 - 0.5, over = st.mouseX > x && st.mouseX < x + wide && st.mouseY > y && st.mouseY < y + high; if (over) told = key;
    rect(x, y + 1, wide, high - 3, over || ledgerPick === key ? 'rgba(200,168,75,.22)' : i % 2 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.045)', 5); rect(x + 8, mid - 7, 11, 15, f.color, 3);
    small(f.short, x + 28, mid, Math.min(21, 200 / (f.short.length * readWide)), '#f0dfb0'); standingBar(v, x + 350, mid, 105); small(signed(v), x + 502, mid, 21, v < 0 ? '#ff9a9a' : '#9ff0b4', 'right'); small(band, x + wide - 10, mid, 20, BAND_COLORS[band] || COL.pale, 'right');
    UI.area(x, y, wide, high, () => { ledgerPick = key; playClick(); });
  });
  if (!FACTIONS[told]) told = 'Vastcart'; const { name } = FACTIONS[told], note = st.ledgerNotes[told], cost = FEUD_COST[told] || 'a slightly faster meter', feud = st.ledger[told] <= COLLAPSE_THRESHOLD;
  smallWrap(`${name}: ${note ? `${signed(note.delta)} last time. ${note.text}` : 'nothing between you yet.'} ${feud ? 'The feud costs' : 'A feud would cost'} thee ${cost}.`, W / 2, 466, 18, 624, feud ? '#ffb0a0' : '#e6dcc0', 'center', 2);
  UI.button(W / 2 - 90, 502, 180, 32, 'CLOSE', closeLedger, { px: 23, key: 'l|Escape|Enter| ', color: '#e6c766' });
}

function closeLedger() {
  st.ledgerOverlayOpen = false;
  playClick();
}

