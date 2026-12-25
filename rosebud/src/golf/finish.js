/**
 * SkyDisorder golf — after the last putt: what the hole paid, what it did to the company, and what comes next.
 */

/**
 * What a hole is worth in each world. A par brings 1.05 times this, a birdie 1.25, a double bogey 0.55.
 * It grows slowly on purpose: the shop, the job fair, the burn rate and every pitch count in the same dollars from the first hole to the bell.
 */
const PURSES = [0, 1500, 1900, 2400, 3000, 3700, 4500, 5500, 7000];
/** How much bigger the money is here than in the first world. */
const purseScale = () => (PURSES[st.currentWorld] || PURSES[1]) / PURSES[1];
/** Runway that comes with the first cheque of each funding round, in holes. */
const ROUND_RUNWAY = 4;

/** How good a hole was, 0 … 1.15. Everything the company feels about it hangs on this number. */
function holeQuality(o) { return o.pickedUp ? 0.1 : o.ace ? 1.15 : o.overPar <= -2 ? 1.05 : o.overPar === -1 ? 0.9 : o.overPar === 0 ? 0.7 : o.overPar === 1 ? 0.45 : 0.2; }

/**
 * Settle a finished hole. o: GolfRound's result, rival: { who, strokes, win, lose }.
 * → what the result card shows: { name, color, rows, stats, lines, rival, after }; after runs instead of the next hole.
 */
function finishHole(o, rival) {
  const world = getWorld(), purse = PURSES[world.id] || PURSES[1], quality = holeQuality(o), golfer = st.roster[0] || null, par = getHolePar();
  const result = quality > 0.8 ? 'great' : quality > 0.55 ? 'good' : quality > 0.35 ? 'bad' : 'terrible', on = (id) => st.equipment.some(e => e.id === id && e.equipped);
  const was = { reputation: st.reputation, hype: st.hype, compliance: st.compliance, auditRisk: st.auditRisk, equity: st.equity, runway: st.runway, score: st.score, strikes: st.strikes }, start = st.money, rows = [];
  const pay = (label, value) => { value = Math.round(value); if (!value) return; rows.push({ label, value }); st.money += value; if (value > 0) st.totalMoneyEarned += value; };
  const [name, color] = Golf.scoreName(o), state = o.pickedUp || o.strokes > rival.strokes ? 'lost' : o.strokes < rival.strokes ? 'won' : 'halved';

  // Money in, money out
  const sponsor = getCurrentSponsor(), share = sponsor.rarity === 'legendary' ? 0.25 : sponsor.rarity === 'epic' ? 0.15 : 0.05, main = purse * (0.35 + quality), feud = computeCrisisDebuff();
  pay(`Purse for a ${name.toLowerCase()}`, main); pay(`Sponsor's ${Math.round(share * 100)}%`, main * share); if (state === 'won') pay('Hole won', purse * 0.25);
  pay('Good name', purse * 0.12 * st.reputation / 100); pay('Team deals', purse * ((st.roster.includes('rogers_rachel') ? 0.06 : 0) + (st.roster.includes('remote_rick') ? 0.04 : 0))); if (consumeOwnedPowerup('coffee')) pay('Espresso Shot', 500);
  pay('Burn rate', -st.burnRate); pay('Compliance fine', -feud.burnPenalty);

  // Standing
  const crit = Math.random() < (on('cap') ? 0.16 : 0.06), gain = Math.round((350 + quality * 950) * (0.75 + world.id * 0.25) * (1 + share) * (crit ? 2 : 1) * (st.roster.includes('springdale_sergio') ? 1.12 : 1) + st.hype * 0.015);
  st.score += gain; st.totalScoreEarned += gain; st.valuation += Math.round(gain * 1.6 + st.hype * 10); st.streak = o.overPar <= 0 && !o.pickedUp ? st.streak + 1 : 0; st.toPar += o.overPar; st.card.push([world.id, st.holeInWorld, par, o.strokes]); if (st.card.length > 90) st.card.shift();
  st.totalHolesCleared += 1; st.worldProgress[world.id] = (st.worldProgress[world.id] || 0) + 1; st.holeInWorld = st.worldProgress[world.id] + 1; if (!on('watch') || st.totalHolesCleared % 3) st.runway -= 1;          // the Status Watch makes every third hole free
  st.reputation = clamp(st.reputation + (result === 'great' ? 3 : result === 'good' ? 1 : -2) + (on('vest') && o.overPar <= 0 && !o.pickedUp ? 3 : 0), 0, 100); st.hype = clamp(st.hype + (crit ? 4 : 0) + (result === 'great' ? 2 : 0) + (on('shades') ? 2 : 0), 0, 100);
  if (result === 'terrible') { st.compliance = clamp(st.compliance - 2, 0, 100); st.auditRisk = clamp(st.auditRisk + 3, 0, 100); } if (st.hype > 75) st.auditRisk = clamp(st.auditRisk + 2, 0, 100);
  if (o.pickedUp || o.overPar >= 3) st.strikes += 1; else if (o.overPar < 0 && st.strikes > 0) st.strikes -= 1; if (state === 'lost') st.equity = clamp(st.equity - 1, 0, 100); st.consecutiveLosses = o.pickedUp || o.overPar >= 2 ? st.consecutiveLosses + 1 : 0;

  const last = world.id === WORLDS.length && st.worldProgress[world.id] >= world.holes;
  const lines = catchLines(() => {
    const reaction = golfer && getShotReactionLine(golfer, classifyGolfScoreOutcome(o.strokes, par), result); if (reaction) sayLine(reaction, result === 'great' || result === 'good' ? COL.gold : COL.ora); if (crit) sayLine('The clip went viral. The score counts twice', COL.pink);
    if (result === 'great') { adjustStanding('Vastcart', 3); adjustStanding('NativeHollows', 2); } else if (result === 'good') adjustStanding('Vastcart', 1); else if (result === 'bad') { adjustStanding('Vastcart', -1); adjustStanding('NativeHollows', 1); } else { adjustStanding('Vastcart', -3); adjustStanding('CommitteeUnnecessarySynergy', -2); }
    if (crit) adjustStanding('CursorSpectacles', 3);
    processInitiativesAfterHole(); updateQuarterProgress(); updateFunding(); updateTeamAfterHole(result); maybeBoardMeeting(); maybeRaiseThreat(); maybeEvent(); maybeAuditEvent(); if (!last) maybeUnlockWorld(); evaluateMilestones();
    if (st.totalHolesCleared % 9 === 0) { const i = (CADDIES.indexOf(st.caddy) + 1) % CADDIES.length; st.caddy = CADDIES[i]; sayLine(`Thy caddy hath resigned. ${st.caddy.name} takes the bag`, COL.cyan); }
  });

  const booked = rows.reduce((sum, r) => sum + r.value, 0), other = Math.round(st.money - start - booked); if (other) rows.push({ label: 'Events and interest', value: other }); rows.push({ label: 'Cash', value: Math.round(st.money), total: true });
  const stats = [{ label: 'Score', text: `+${commas(st.score - was.score)}`, color: COL.pink }], change = (label, key, good = 1, unit = '') => { const d = Math.round(st[key] - was[key]); if (d) stats.push({ label, text: `${d > 0 ? '+' : '−'}${Math.abs(d)}${unit}`, color: d * good > 0 ? COL.grn : COL.red }); };
  change('Strikes', 'strikes', -1); change('Runway, holes', 'runway'); change('Reputation', 'reputation'); change('Hype', 'hype'); change('Compliance', 'compliance'); change('Audit risk', 'auditRisk', -1); change('Equity', 'equity', 1, '%');

  st.golf = null; const why = last ? '' : Golf.whyOver(); if (why) { const end = { text: why, color: COL.red }; keepLine(end); lines.unshift(end); } saveMeta(); saveRun();
  return { name, color, quality, crit, rows, stats, lines: lines.slice(0, 7), rival: { who: rival.who, strokes: rival.strokes, state, line: state === 'won' ? rival.lose : rival.win }, after: last ? goPublic : why ? () => endRun(why) : null };
}

/** The last hole of the last world: ring the bell. */
function goPublic() {
  if (!st.wentPublic) { st.wentPublic = true; st.wealth += Math.max(25000, st.score); meta.wealth = st.wealth; saveMeta(); saveRun(); }
  triggerIPO();
}

/**
 * Between two holes at most one visitor: the quarterly review (every 3rd hole), a pitch (2, 6, 10 …), a spoon, the pivot table
 * in a crisis, or a letter from the authorities. Each one comes back through Golf.tee(). What was shown is saved first, so that a
 * reload never shows it twice. A run that the last hole ended, or took public, goes there first: closing the game on the result
 * card and coming back must not let a pitch pay the bill.
 */
function resolvePostHole() {
  const h = st.totalHolesCleared, keep = () => { saveMeta(); saveRun(); }, world = getWorld();
  if (world.id === WORLDS.length && (st.worldProgress[world.id] || 0) >= world.holes) { goPublic(); return; }
  const why = Golf.whyOver(); if (why) { endRun(why); return; }
  if (h > 0 && h % 3 === 0 && !st.quarterlyShownForHole[h]) { st.quarterlyShownForHole[h] = true; keep(); triggerQuarterlyReview(); return; }
  if (h > 0 && (h - 2) % 4 === 0 && !st.pitchShownForHole[h]) { st.pitchShownForHole[h] = true; keep(); triggerPitchGauntlet(); return; }
  const spoon = checkSpoonAwards(); if (spoon) { keep(); triggerSpoonCeremony(spoon); return; }
  st.screen = 'playing'; checkPivotCrisis(); if (st.screen !== 'playing') return;
  if (h > 1 && Math.random() < 0.22 + st.currentWorld * 0.03) { keep(); triggerBureaucracyEvent(); if (st.screen !== 'playing') return; }
  Golf.tee(); keep();
}
