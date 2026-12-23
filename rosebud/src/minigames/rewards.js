// SkyDisorder — What a game is worth: faction standing and help with the next swing.

// GP-8-EXT / NEXT-STEP-FACTION-REWARDS
// Unique faction-standing consequences when a GP-8 minigame VARIANT resolves.
// Additive and surgically removable: delete this block + the five tagged
// applyVariantFactionReward(...) calls + the RPS _lastPivotChoiceId capture.
// Base games (pong/breakout/catch/flappy/memory/rps/tetris/ttt/twentyforty)
// have no variant, so this is a no-op for them.
// Uses frozen PascalCase keys only, routed through adjustStanding().
// Idempotent via mini._variantRewardApplied.
const VARIANT_STANDING_REWARDS = {
  // Sir Wastrel: a tidy loss is a love letter to the Schedule C.
  tax_shelter_tetris: {
    win: {
      standings: { CommitteeUnnecessarySynergy: 5, PredictiveCompliance: 4 },
      stats: { auditRisk: -4 },
      popup: 'Losses so beautiful the Committee framed them. The taxman looked away, ashamed.' // HUMOR-SHARPEN
    },
    loss: {
      standings: { PredictiveCompliance: -6 },
      stats: { auditRisk: 6 },
      popup: 'Thou turned a PROFIT. Disgusting. The Ministry opened a file AND a group chat.' // HUMOR-SHARPEN
    }
  },
  // Brother Idleworth: failing the LARP honestly earns more than perfect fakery.
  stealth_mode: {
    win: {
      standings: { MigratoryFounders: 3, NativeHollows: -2 },
      stats: {},
      popup: 'Flawless fakery. The Confraternity nods. Henrietta starts a list with thy name on it.' // HUMOR-SHARPEN
    },
    loss: {
      standings: { NativeHollows: 7 },
      stats: {},
      popup: 'A Direct Answer to a Direct Question — illegal in three funds. The Hollows love it.' // HUMOR-SHARPEN
    }
  },
  // Pivot Addict: reward depends on the narrative chosen, not merely the score.
  pivot_roulette: {
    hype: {
      standings: { CursorSpectacles: 4, MigratoryFounders: 3, NativeHollows: -3 },
      stats: {},
      popup: 'Same product, richer font. The Spectacles gleam. The Hollows have met this man before.' // HUMOR-SHARPEN
    },
    grounded: {
      standings: { NativeHollows: 5, CursorSpectacles: -2 },
      stats: {},
      popup: 'Thou named a real thing that exists. The room panicked. Henrietta poured a second cup.' // HUMOR-SHARPEN
    }
  }
};

// Which pivot_roulette narratives read as hype/contrarian vs grounded.
const PIVOT_ROULETTE_HYPE_IDS = new Set(['rock', 'paper']); // AI DIRT, CRYPTO

// SAAS ('scissors') = grounded/locally-coherent.
// GP-8-EXT / FINAL: short themed Ledger notes so the variant's faction
// consequence is visible in the Ledger overlay, not just the field popup.
const VARIANT_LEDGER_NOTES = {
  rise: 'The Ledger warms to thy rebrand.',
  fall: 'The Ledger frowns; thy rebrand is duly noted.'
};

function applyVariantFactionReward(mini, won) {
  if (!mini || mini._variantRewardApplied) return;
  const variant = mini.variant;
  const cfg = VARIANT_STANDING_REWARDS[variant];
  if (!cfg) return; // base game — no variant consequence

  let branch;
  // GP-8-EXT / POLISH: track whether the branch reads as a "positive" outcome so
  // the popup color matches the actual branch (pivot_roulette keys off narrative,
  // not win/loss, so we can't just reuse `won` for the color).
  let positive = won;
  if (variant === 'pivot_roulette') {
    const hype = mini._lastPivotChoiceId ? PIVOT_ROULETTE_HYPE_IDS.has(mini._lastPivotChoiceId) : won;
    branch = hype ? cfg.hype : cfg.grounded;
    positive = hype; // hype pivots pop gold-green; grounded reads as the softer path
  } else {
    branch = won ? cfg.win : cfg.loss;
  }
  if (!branch) return;

  mini._variantRewardApplied = true; // idempotent: never double-apply

  let primaryKey = null, primaryDelta = 0;
  if (branch.standings) {
    for (const key in branch.standings) {
      const d = branch.standings[key];
      adjustStanding(key, d);
      if (Math.abs(d) > Math.abs(primaryDelta)) { primaryKey = key; primaryDelta = d; } // GP-8-EXT / FINAL: track biggest swing
    }
  }
  if (branch.stats) {
    for (const key in branch.stats) applyStatChange(key, branch.stats[key]);
  }
  if (branch.popup) addPopup(branch.popup, W / 2, 214, positive ? COL.grn : COL.ora, 6, 4.2); // GP-8-EXT / POLISH: color by actual branch
  // GP-8-EXT / FINAL: surface the biggest standing swing in the Ledger overlay queue.
  if (primaryKey && Array.isArray(st.ledgerPopups)) {
    st.ledgerPopups.push({
      faction: primaryKey,
      delta: primaryDelta,
      flavor: primaryDelta > 0 ? VARIANT_LEDGER_NOTES.rise : VARIANT_LEDGER_NOTES.fall,
      life: 3.5, maxLife: 3.5
    });
  }
}

// Fix: endChaos — getPerformance() returns object, extract scalar score
function perfToScalar(perf) {
  if (typeof perf === 'number') return clamp(perf, 0, 100);
  if (perf && typeof perf === 'object') {
    // Reverse-engineer a 0-100 score from the performance contract
    // angleDeviation near 0 = good, powerBoost > 0 = good, chaosFactor near 0 = good
    const aimScore = clamp(100 - Math.abs(perf.angleDeviation || 0) * 4, 0, 100);
    const powerScore = clamp(50 + (perf.powerBoost || 0) * 166, 0, 100);
    const chaosScore = clamp(100 - (perf.chaosFactor || 0) * 100, 0, 100);
    return (aimScore * 0.35 + powerScore * 0.35 + chaosScore * 0.30);
  }
  return 50;
}
