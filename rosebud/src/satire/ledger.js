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

// ── END CRISIS LINES ─────────────────────────────────────────────────────────
// adjustStanding: the ONLY correct way to change a faction standing.
// opts.noRipple = true means depth-1 (called from ripple loop) — never recurse further.
function adjustStanding(faction, delta, opts = {}) {
  if (!Object.prototype.hasOwnProperty.call(st.ledger, faction)) return;

  const prevVal = st.ledger[faction];
  st.ledger[faction] = clamp(prevVal + delta, -100, 100);
  const newVal = st.ledger[faction];

  if (!opts.noRipple) {
    const row = FACTION_CONFLICTS[faction] || {};
    for (const [other, factor] of Object.entries(row)) {
      if (Object.prototype.hasOwnProperty.call(st.ledger, other)) {
        const rippleDelta = Math.round(delta * factor);
        if (rippleDelta !== 0) {
          // depth-1 only: noRipple guard prevents infinite recursion
          adjustStanding(other, rippleDelta, { noRipple: true });
        }
      }
    }
    // queue a flavor line for primary faction only (ripple targets are noise)
    queueLedgerFlavor(faction, delta);

    // ── Crisis threshold crossing detection ─────────────────────────────────
    if (!st.ledgerCrisisActive) st.ledgerCrisisActive = {};
    const fname = FACTIONS[faction]?.short || faction;

    if (prevVal > COLLAPSE_THRESHOLD && newVal <= COLLAPSE_THRESHOLD) {
      // Crossed INTO Blood Feud territory — fire crisis popup
      st.ledgerCrisisActive[faction] = true;
      const line = FACTION_CRISIS_LINES[faction] || `${fname} hath formally declared a Blood Feud.`;
      addPopup(`⚔ BLOOD FEUD: ${fname.toUpperCase()}`, W / 2, H / 2 - 55, COL.red, 12, 5.0, false);
      addPopup(line, W / 2, H / 2 - 30, '#ff8888', 6, 5.5, false);
      addPopup('[ L to open the Ledger ]', W / 2, H / 2 - 8, '#884444', 5, 4.5, false);
      st.shake = Math.max(st.shake, 7);
      playFail();

    } else if (prevVal <= COLLAPSE_THRESHOLD && newVal > COLLAPSE_THRESHOLD) {
      // Climbed BACK above threshold — fire recovery popup
      st.ledgerCrisisActive[faction] = false;
      const line = FACTION_RECOVERY_LINES[faction] || `${fname} hath lifted the Blood Feud. For now.`;
      addPopup(`✦ FEUD COOLING: ${fname.toUpperCase()}`, W / 2, H / 2 - 45, COL.grn, 10, 4.5, false);
      addPopup(line, W / 2, H / 2 - 22, '#88ffaa', 6, 4.5, false);
      playSuccess();
    }
    // ── End crisis detection ─────────────────────────────────────────────────
  }
}

// queueLedgerFlavor: push a flavor popup into the ledger popup queue
function queueLedgerFlavor(faction, delta) {
  const flavor = pickLedgerFlavor(faction, delta);
  if (!flavor) return;
  st.ledgerPopups.push({
    faction,
    delta,
    flavor,
    life: 3.5,
    maxLife: 3.5
  });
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

// computeBand: legacy alias — use bandOf() for new code
function computeBand(standing) { return bandOf(standing); }

// Band display config: color by band name
const BAND_COLORS = {
  'Blood Feud': '#ff3333',
  'Frosty':     '#88aacc',
  'Neutral':    '#aaaaaa',
  'Warm':       '#ffe066',
  'Patron':     '#4ade80',
};

// CS-6: drawLedger — parchment panel showing all 11 faction standings.
// Rendered as an overlay on top of drawPlaying() when st.ledgerOverlayOpen is true.
// Dirty-flag: factions with a pending ledgerPopup get a pulsing bar outline.
function drawLedger() {
  // Panel geometry — centred, near-full height
  const PW = 560, PH = 440;
  const PX = (W - PW) / 2, PY = (H - PH) / 2;

  // Backdrop scrim
  X.save();
  X.fillStyle = 'rgba(5,10,8,0.88)';
  X.fillRect(0, 0, W, H);

  // Parchment panel background
  const panelGrad = X.createLinearGradient(PX, PY, PX, PY + PH);
  panelGrad.addColorStop(0,   '#1a1208');
  panelGrad.addColorStop(0.4, '#120e06');
  panelGrad.addColorStop(1,   '#0d0a04');
  roundRectPath(X, PX, PY, PW, PH, 10);
  X.fillStyle = panelGrad;
  X.fill();
  X.strokeStyle = '#c8a84b';
  X.lineWidth = 2;
  X.stroke();

  // Inner border (inset by 4px) — decorative double-line effect
  X.strokeStyle = 'rgba(200,168,75,0.25)';
  X.lineWidth = 1;
  roundRectPath(X, PX + 6, PY + 6, PW - 12, PH - 12, 7);
  X.stroke();

  // Header
  txt('THE LEDGER OF QUILLHAVEN', W / 2, PY + 22, 11, '#c8a84b', false);
  txt('A REGISTER OF POLITICAL STANDING', W / 2, PY + 40, 5, '#8a6e2a', false);

  // Separator rule
  X.strokeStyle = 'rgba(200,168,75,0.4)';
  X.lineWidth = 1;
  X.beginPath(); X.moveTo(PX + 20, PY + 52); X.lineTo(PX + PW - 20, PY + 52); X.stroke();

  // Pending dirty-flag set (factions that have unshown flavor popups = recently changed)
  const dirtyFactions = new Set(st.ledgerPopups.map(p => p.faction));

  // Row layout
  const ROW_H = 32;
  const ROW_X = PX + 16;
  const ROW_W = PW - 32;
  const ROWS_Y = PY + 60;
  const BAR_X = ROW_X + 168;
  const BAR_W = ROW_W - 168 - 72; // space for swatch+name left, value+band right
  const BAR_H = 10;
  const MIDPOINT = BAR_X + BAR_W / 2; // x-position of standing=0

  const factionKeys = Object.keys(FACTIONS);

  factionKeys.forEach((key, i) => {
    const f = FACTIONS[key];
    const val = st.ledger[key] ?? 0;
    const band = bandOf(val);
    const bandCol = BAND_COLORS[band] || COL.dim;
    const dirty = dirtyFactions.has(key);
    const ry = ROWS_Y + i * ROW_H;

    // Row background (alternate stripes)
    X.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.18)';
    X.fillRect(ROW_X, ry + 2, ROW_W, ROW_H - 4);

    // Faction color swatch
    X.fillStyle = f.color;
    roundRectPath(X, ROW_X + 2, ry + 9, 12, 14, 3);
    X.fill();

    // Short name — truncate if needed
    const shortName = f.short.length > 18 ? f.short.slice(0, 17) + '…' : f.short;
    txt(shortName, ROW_X + 22, ry + 16, 5.5, '#d4b87a', false, 'left');

    // Bar track
    rect(BAR_X, ry + 10, BAR_W, BAR_H, 'rgba(0,0,0,0.55)', 3);

    // Zero line (midpoint tick)
    X.strokeStyle = 'rgba(200,168,75,0.3)';
    X.lineWidth = 1;
    X.beginPath(); X.moveTo(MIDPOINT, ry + 8); X.lineTo(MIDPOINT, ry + 22); X.stroke();

    // Filled bar segment
    const clampedVal = clamp(val, -100, 100);
    const filled = (clampedVal / 100) * (BAR_W / 2);
    if (filled > 0) {
      // Positive: midpoint → right
      const barGrad = X.createLinearGradient(MIDPOINT, 0, MIDPOINT + filled, 0);
      barGrad.addColorStop(0, 'rgba(74,222,128,0.7)');
      barGrad.addColorStop(1, 'rgba(74,222,128,1)');
      roundRectPath(X, MIDPOINT, ry + 10, filled, BAR_H, 2);
      X.fillStyle = barGrad;
      X.fill();
    } else if (filled < 0) {
      // Negative: left of midpoint
      const neg = Math.abs(filled);
      const barGrad = X.createLinearGradient(MIDPOINT - neg, 0, MIDPOINT, 0);
      barGrad.addColorStop(0, clampedVal <= COLLAPSE_THRESHOLD ? 'rgba(255,30,30,1)' : 'rgba(255,80,80,0.7)');
      barGrad.addColorStop(1, clampedVal <= COLLAPSE_THRESHOLD ? 'rgba(255,80,80,0.9)' : 'rgba(255,120,120,0.5)');
      roundRectPath(X, MIDPOINT - neg, ry + 10, neg, BAR_H, 2);
      X.fillStyle = barGrad;
      X.fill();
    }

    // Dirty-flag: pulsing outline around bar track
    if (dirty) {
      const pulse = 0.55 + 0.45 * Math.sin(st.time * 8);
      X.strokeStyle = `rgba(255,220,80,${pulse})`;
      X.lineWidth = 1.5;
      roundRectPath(X, BAR_X, ry + 10, BAR_W, BAR_H, 3);
      X.stroke();
    }

    // Collapse threshold tick line
    const collapseX = MIDPOINT + (COLLAPSE_THRESHOLD / 100) * (BAR_W / 2);
    X.strokeStyle = 'rgba(255,50,50,0.5)';
    X.lineWidth = 1;
    X.beginPath(); X.moveTo(collapseX, ry + 7); X.lineTo(collapseX, ry + 23); X.stroke();

    // Numeric value
    const valStr = (val >= 0 ? '+' : '') + Math.round(val);
    txt(valStr, BAR_X + BAR_W + 6, ry + 16, 5.5, val < 0 ? '#ff8888' : '#aaffaa', false, 'left');

    // Band label
    txt(band, BAR_X + BAR_W + 54, ry + 16, 5, bandCol, false, 'left');
  });

  // Footer separator
  const footY = PY + PH - 42;
  X.strokeStyle = 'rgba(200,168,75,0.3)';
  X.lineWidth = 1;
  X.beginPath(); X.moveTo(PX + 20, footY); X.lineTo(PX + PW - 20, footY); X.stroke();

  // Legend row
  txt('◆ BLOOD FEUD ≤ -60', PX + 32, footY + 14, 4.5, '#ff5555', false, 'left');
  txt('◆ PATRON ≥ +60', PX + 200, footY + 14, 4.5, '#4ade80', false, 'left');

  // Close hint
  drawButton(PX + PW - 112, footY + 4, 100, 24, 'CLOSE  [L]', true, '#8a6e2a');
  txt('L or ESC to close', W / 2, PY + PH - 10, 4.5, '#5a4a1a', false);

  X.restore();
}

// CS-6: closeLedger — single exit point, mirrors the pattern of other overlays.
function closeLedger() {
  st.ledgerOverlayOpen = false;
  playClick();
}

// CS-6: clickLedger — handles clicks when the ledger overlay is open.
// Returns true if the click was consumed by the ledger.
function clickLedger(mx, my) {
  const PW = 560, PH = 440;
  const PX = (W - PW) / 2, PY = (H - PH) / 2;
  // Close button hit test
  const btnX = PX + PW - 112, btnY = PY + PH - 38;
  if (mx > btnX && mx < btnX + 100 && my > btnY && my < btnY + 24) {
    closeLedger();
    return true;
  }
  // Click anywhere outside the panel also closes
  if (mx < PX || mx > PX + PW || my < PY || my > PY + PH) {
    closeLedger();
    return true;
  }
  return true; // consume all clicks while open
}
