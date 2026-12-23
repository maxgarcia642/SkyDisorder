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

// What the Ledger remembers about it.
const VARIANT_LEDGER_NOTES = {
  rise: 'The Ledger warms to thy rebrand.',
  fall: 'The Ledger frowns; thy rebrand is duly noted.'
};

/** The three reskins move the factions: once a game, and once a hole however often they are played. */
function applyVariantFactionReward(mini, won) {
  const cfg = mini && VARIANT_STANDING_REWARDS[mini.variant];
  if (!cfg || mini._variantRewardApplied) return;
  mini._variantRewardApplied = true;
  if (!firstThisHole(`variant:${mini.variant}`)) return;

  // The pivot goes by the story that was told, the other two by how the game went.
  const hype = mini._lastPivotChoiceId ? PIVOT_ROULETTE_HYPE_IDS.has(mini._lastPivotChoiceId) : won, good = mini.variant === 'pivot_roulette' ? hype : won;
  const branch = mini.variant === 'pivot_roulette' ? (hype ? cfg.hype : cfg.grounded) : won ? cfg.win : cfg.loss;
  let most = ''; for (const key in branch.standings) { adjustStanding(key, branch.standings[key]); if (!most || Math.abs(branch.standings[key]) > Math.abs(branch.standings[most])) most = key; }
  for (const key in branch.stats) applyStatChange(key, branch.stats[key]);
  if (most) { const delta = branch.standings[most]; st.ledgerNotes[most] = { delta, text: delta > 0 ? VARIANT_LEDGER_NOTES.rise : VARIANT_LEDGER_NOTES.fall }; st.ledgerLast = most; }
  sayLine(branch.popup, good ? COL.grn : COL.ora);
}

/** The score, 0 … 100, back out of a performance: the exact way back from scoreToPerformance(). */
function perfToScalar(perf) {
  if (typeof perf === 'number') return clamp(perf, 0, 100);
  return perf && typeof perf.chaosFactor === 'number' ? clamp(100 - perf.chaosFactor * 100, 0, 100) : 50;
}
