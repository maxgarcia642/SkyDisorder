/**
 * Every page of the game, in every state it can be in, and what can be wrong with the picture of one: a text that is cut off, that lies
 * on another one or under a box, that sticks out of its button, or that is too faint. The pictures come from stage.mjs.
 */
import { openStage } from './stage.mjs';

export const PAGES = {};
const page = (name, code) => { PAGES[name] = code; };

const RUN = 'startNewRun(1); clearLines(); UNSAVED.clear(); Object.assign(st, { screen: "menu", transition: 0, returnTo: null, ledgerOverlayOpen: false, boardOpen: false, pregateMini: null, chaosMini: null, trainingMini: null, arcadeMini: null, arcadePhase: "select", money: 123456, time: 40 }); UI.mark = null; ';
const TEAM = RUN + '{ const all = Object.keys(ARCHETYPE_STATS); st.roster = all.slice(0, 4); st.bench = all.slice(4, 9); for (const id of all.slice(0, 9)) st.teamStats[id] = { stamina: 80, morale: 60, loyalty: 50 }; } ';
const NOTES = 'st.footnoteState = { unlocked: ARCHITECT_FOOTNOTES.map(f => f.id), unread: ARCHITECT_FOOTNOTES.slice(-5).map(f => f.id) }; ', FEUDS = 'for (const k of ["Vastcart", "Forgeharvest", "MechanicalCrow", "PredictiveCompliance", "NativeHollows"]) st.ledger[k] = -80; ', EXTREMES = 'Object.keys(st.ledger).forEach((k, i) => { st.ledger[k] = i < 6 ? 80 - i : -90 + i; }); ';

// ── the menu and its pages ────────────────────────────────────────────────────────────────
page('menu, no run', 'st.runActive = false; st.golf = null; Object.assign(st, { screen: "menu", transition: 0, time: 40 });');
page('menu, a run', RUN + NOTES + 'st.storyLog = ["[Pitch] A thing of a very long name that goes on for quite a while: invest. They bought a second yacht and named it after thee, and the board is not amused."];');
page('worldmap', RUN + 'st.screen = "worldmap";');
page('worldmap, all open', RUN + 'st.worldsUnlocked = WORLDS.map(w => w.id); for (const w of WORLDS) st.worldProgress[w.id] = w.id < 5 ? w.holes : 0; Object.assign(st, { funding: FUNDING_ROUNDS.length - 1, reputation: 100, hype: 100, compliance: 100, quarter: 12, screen: "worldmap" });');
page('jobfair, a full team', TEAM + 'st.screen = "jobfair";'); page('jobfair', RUN + 'st.screen = "jobfair";');
page('bench, a full team', TEAM + 'st.screen = "bench";'); page('bench, alone', RUN + 'st.screen = "bench";');
page('training', RUN + 'st.screen = "training";'); page('arcade', RUN + 'st.screen = "arcade";'); page('arcade, result', RUN + 'st.screen = "arcade"; startArcade(5); st.arcadeMini.raw = 77; endArcade(); clearLines();');
page('watch, bet', RUN + 'createWatchMatch(); st.screen = "watch";'); page('watch, match', RUN + 'createWatchMatch(); placeWatchBet(500, "A"); st.screen = "watch"; for (let i = 0; i < 100; i++) updateWatch(1 / 60); clearLines();'); page('watch, result', RUN + 'createWatchMatch(); placeWatchBet(500, "A"); st.screen = "watch"; for (let i = 0; i < 4000 && st.watch.phase === "sim"; i++) updateWatch(1 / 60); clearLines();');
page('repo, none', RUN + 'st.uploadedRepos = []; st.screen = "repo";'); page('repo', RUN + 'st.uploadedRepos = [1, 2, 3, 4].map(i => ({ name: "a-folder-with-a-rather-long-name-number-" + i, files: 1234, fileCount: 1234, totalLines: 987654, langs: { JavaScript: 5, Python: 4, TypeScript: 3, Markdown: 2, HTML: 1 } })); st.screen = "repo";');
page('shop, for one hole', RUN + 'st.shopTab = "powerups"; st.powerups[1].owned = true; st.screen = "shop";'); page('shop, to keep', RUN + 'st.shopTab = "equipment"; st.equipment[0].owned = st.equipment[0].equipped = st.equipment[1].owned = true; st.screen = "shop";');
page('settings', RUN + 'st.screen = "settings";'); page('settings, not saved', RUN + 'UNSAVED.add("x"); st.screen = "settings";');
page('said', RUN + 'BAND.log.length = 0; for (let i = 0; i < 60; i++) keepLine({ text: i % 3 ? "A line of the usual length for this game, neither short nor long: number " + i : "The Committee for Unnecessary Synergy has reviewed this swing and asks, with all the warmth of a quarterly filing, that the ball be informed of its targets. " + i, color: "#fff" }); st.screen = "said";'); page('said, nothing', RUN + 'BAND.log.length = 0; st.screen = "said";');
page('leaderboard, none', RUN + 'st.leaderboard = []; st.screen = "leaderboard";'); page('leaderboard', RUN + 'st.leaderboard = Array.from({ length: 12 }, (_, i) => ({ score: 1234567 - i * 1000, money: 9876543 - i, holes: 88, toPar: i * 9 - 40, world: 8, funding: FUNDING_ROUNDS[FUNDING_ROUNDS.length - 1 - i % 3], quarter: 12, reputation: 100, hype: 100 })); st.screen = "leaderboard";');
page('credits', RUN + 'st.screen = "credits";'); page('footnotes', RUN + NOTES + 'st.footnoteLedgerScroll = 0; showLatestFootnote(); st.screen = "footnotes";'); page('footnotes, none', RUN + 'st.footnoteState = { unlocked: [], unread: [] }; st.screen = "footnotes";'); page('paused', RUN + 'st.screen = "paused";');

// ── who comes between two holes, and how a run ends ───────────────────────────────────────
page('pitch', RUN + '{ const said = (p) => (p.pitch || p.pitchLine || "").length; st.currentPitch = PITCH_DECK.reduce((a, b) => (said(b) > said(a) ? b : a)); } st.screen = "pitch";');
page('review', RUN + 'st.currentReviewTemplate = QUARTERLY_TEMPLATES[0]; st.currentReviewVoiceLine = [{ who: "Lord Buzzwick", line: "The crows have counted thy practice swings, and the number is not one we would share with investors." }, { who: "The Architect", line: "I drew this corridor. I did not draw this swing." }]; Object.assign(st, { quarter: 12, quarterProgress: 98, quarterGoal: 99, money: 0, ventureDebt: { active: true, principal: 25000, rate: 0.27, dueQuarter: 9 } }); updateQuarterProgress(); clearLines(); st.screen = "review";');                                                  // interest, the note that is due and a fresh one: the longest line there is about a debt
page('bureaucracy', RUN + 'st.currentBureaucracyEvent = BUREAUCRACY_EVENTS.find(e => e.choices && e.choices.length > 2) || BUREAUCRACY_EVENTS[0]; st.screen = "bureaucracy";'); page('bureaucracy, one answer', RUN + 'st.currentBureaucracyEvent = BUREAUCRACY_EVENTS.find(e => !e.choices) || BUREAUCRACY_EVENTS[0]; st.screen = "bureaucracy";');
page('pivot', RUN + 'st.pivotSource = "hotkey"; st.pivotPick = 4; st.screen = "pivot";'); page('pivot, in a crisis', RUN + FEUDS + 'st.pivotSource = "crisis"; st.pivotPick = 0; st.screen = "pivot";');
page('spoon', RUN + 'st.currentSpoon = CEREMONIAL_SPOONS.reduce((a, b) => (b.name.length > a.name.length ? b : a)); st.screen = "spoon_ceremony";');
page('ipo, roll call', RUN + 'triggerIPO(); clearLines(); st.ipoIndex = 7;'); page('ipo, bell', RUN + 'triggerIPO(); clearLines(); st.wealth = 12345678; st.ipoIndex = 99;');
page('epilogue', RUN + 'Object.assign(st, { totalHolesCleared: 40, score: 1e6, wealth: 1e7 }); st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 0; st.screen = "epilogue";');
page('gameover', RUN + 'st.liquidationSummary = null; st.boardMessage = "The runway has ended. It was on every slide."; st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 0; st.screen = "gameover";');
page('gameover, in debt', RUN + 'st.boardMessage = "The lenders came with a van, a list, and a very polite man who called this a restructuring."; st.liquidationSummary = { flavor: "Everything with a serial number has been carried out in good order, and thy chair was sold to thy rival at a price that will be spoken of.", principal: 25000, interest: 8000 }; st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 0; st.screen = "gameover";');
page('gameover, the ledger', RUN + 'st.liquidationSummary = null; ' + EXTREMES + 'st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 1; st.screen = "gameover";'); page('gameover, the verdict', RUN + EXTREMES + 'st.gameOverCeremony = computeCeremony(); st.ceremonyPhase = 2; st.runActive = false; st.screen = "gameover";');

// ── the course ────────────────────────────────────────────────────────────────────────────
const go = (n) => `for (let i = 0; i < ${n}; i++) Golf.update(1 / 60); `, HOLE = RUN + `st.settings.calm = true; st.holeInWorld = 3; st.golf = null; Golf.touch = false; Golf.leave(); Golf.tee(); for (let i = 0; i < 60 && Golf.step < Golf.READY; i++) { drawScreen(); Golf.update(1 / 60); } ${go(25)}clearLines(); st.totalHolesCleared = 5; `, PLAY = `${HOLE}Golf.go(); ${go(90)}clearLines(); st.screen = "playing"; `, SHOT = `st.golf.review = true; Golf.press(); Golf.round.swing(1, 0); for (let i = 0; i < 2000 && Golf.round.phase !== "ready"; i++) Golf.update(1 / 60); ${go(5)}clearLines();`;
page('golf, making a hole', RUN + 'st.golf = null; Golf.leave(); Golf.tee();'); page('golf, the first card', HOLE + 'st.totalHolesCleared = 0;'); page('golf, card', HOLE + 'st.strikes = 2; st.golf.still = st.golf.sharp = true; st.powerups.find(p => p.id === "mulligan").owned = true;');
page('golf, card and a line', HOLE + 'sayLine("The Architect notes: the first tee was drawn on a napkin, the napkin was billed as intellectual property, and the invoice is still walking up and down the fairway looking for somebody to sign it.", "#4fc3f7", { who: "The Architect" }); updateBand(0.5); updateBand(0.5);');
page('golf, the first hint', PLAY + 'st.totalHolesCleared = 0;'); page('golf, ready', PLAY); page('golf, in a feud', PLAY + FEUDS + 'Golf.tee();'); page('golf, a high draw', `${PLAY}Golf.form(-1, 1); ${go(20)}`); page('golf, a low fade while the meter runs', `${PLAY}Golf.form(1, -1); Golf.press(); ${go(20)}`); page('golf, the pad is new', `${PLAY}st.totalHolesCleared = 1; ${go(20)}`);
page('golf, something in the way', `${PLAY}{ const r = Golf.round, x = r.ball.x + Math.sin(r.aim) * 45, y = r.ball.y + Math.cos(r.aim) * 45, tree = { ...Golf.hole.trees[0], x, y, z: Golf.hole.heightAt(x, y), r: 4, h: 20, solid: false }; Golf.hole.trees.push(tree); if (Golf.hole.treeRows) for (let k = 0; k < Golf.hole.treeRows.length; k++) if (Math.abs((k - 8) * 8 + 4 - y) < 14) (Golf.hole.treeRows[k] ||= []).push(tree); Golf.hole.treeTop = Math.max(Golf.hole.treeTop, tree.z + 20); r.think(); } ${go(20)}`); page('golf, held swing', PLAY + 'st.settings.hold = true; Golf.tee();'); page('golf, touch', PLAY + 'Golf.touch = true;');
page('golf, held too short', `${PLAY}st.totalHolesCleared = 0; st.settings.hold = true; Golf.tee(); Golf.key(" "); ${go(2)}Golf.keyUp(" "); ${go(20)}`); page('golf, after the first shot', `${PLAY}st.totalHolesCleared = 0; ${SHOT}`); page('golf, after a shot in a feud', `${PLAY}${FEUDS}Golf.tee(); ${SHOT}`); page('golf, back at the ball after a shot', `${PLAY}${SHOT}${go(17)}drawScreen(); Golf.rival.spots[0] = { ...Golf.rival.spots[0], lie: "rough", to: Golf.view.ground(380, 206) };`);      // a moment later than the two before it: the camera has come back, the words are still up, and the rival's ball lies right behind them
page('golf, power', `${PLAY}Golf.press(); ${go(20)}`); page('golf, held power', `${PLAY}st.settings.hold = true; Golf.tee(); Golf.press(); ${go(20)}`); page('golf, timing', `${PLAY}Golf.press(); ${go(40)}Golf.press(); ${go(10)}`);
page('golf, flight', `${PLAY}Golf.press(); ${go(40)}Golf.press(); for (let i = 0; i < 200 && Golf.round.phase === "timing"; i++) { if (Golf.round.pos < 0.02) Golf.press(); Golf.update(1 / 60); } ${go(40)}st.screen = "playing"; st.chaosMini = null; clearLines(); sayLine("Somebody in a very soft vest has asked the ball for a status update, and the ball has answered that it is trending upwards, for now.", "#ffd54a"); updateBand(0.5); updateBand(0.5);`);
page('golf, putting', `${PLAY}Golf.round.ball = { x: Golf.hole.pin.x - 3, y: Golf.hole.pin.y - 5, lie: "green" }; Golf.round.strokes = 2; Golf.round.address(); ${go(60)}`);
page('golf, toast', PLAY + 'Golf.say("IN THE SPREADSHEET OF DESPAIR", "+1 stroke. Drop beside it", "#4fc3f7", 2.2); Golf.toast.t = 0.8;'); page('golf, big word', PLAY + 'Golf.word = { text: "DOUBLE BOGEY", sub: "from 34 FT", color: "#ffb74d", t: 0.8 };'); page('golf, verdict', PLAY + 'Golf.verdict = { word: "late", t: 0.3 };');
page('golf, result', PLAY + 'Golf.round.over = { strokes: 5, par: 4, putts: 3, penalties: 1, pickedUp: false, ace: false, overPar: 1, green: false, drive: 210, longPutt: 7 }; Golf.round.phase = "over"; Golf.result = finishHole(Golf.round.over, Golf.rival); Golf.result.golf = Golf.round.over; Golf.stage = "result"; Golf.since = 1; clearLines();');
const DONE = 'st.worldProgress[1] = st.holeInWorld = WORLDS[0].holes; st.golf = null; Golf.tee(); clearLines();'; page('golf, next world closed', RUN + 'Object.assign(st, { reputation: 5, hype: 5, compliance: 5, funding: 0, money: 100 }); ' + DONE); page('golf, next world open', RUN + 'Object.assign(st, { reputation: 100, hype: 100, compliance: 100, quarter: 9, funding: 5 }); ' + DONE);
page('golf, the firm', TEAM + PLAY.slice(RUN.length) + 'Golf.panel = "firm"; st.activeInitiatives = [{ title: "Synergy Without Borders", duration: 3 }, { title: "Aggressive Humility", duration: 2 }, { title: "Pre-emptive Reorganization", duration: 1 }];'); page('golf, the firm in a feud', PLAY + FEUDS + 'Golf.panel = "firm"; st.ventureDebt = { active: true, principal: 25000, rate: 0.18, dueQuarter: 7 };');
page('golf, the board', PLAY + 'Golf.stage = "none"; st.boardOpen = true; st.boardImpact = "burn"; st.boardMessage = "Lady Synergy Karen: The numbers are not bad, they are pre-good, and until they are good we shall meet every Thursday at an hour that suits nobody, with slides, and thou shalt bring the slides.";'); page('golf, the ledger', PLAY + 'st.ledgerOverlayOpen = true; Object.keys(st.ledger).forEach((k, i) => { st.ledger[k] = i * 18 - 95; });');

// ── the mini-games, and the page that stands before one with LARGE TEXT ───────────────────
const QUIP = 'st.pregateMini.announcer = "The Committee has asked for a volunteer, and the volunteer has asked for a Committee. Both requests are now with a subcommittee of one."; ', run = (which, n) => `beginMini(st.${which}); for (let i = 0; i < ${n}; i++) st.${which}.update(1 / 60);`, warm = (id) => `${HOLE}st.pregateMini = createMinigameInstance("${id}", { worldId: 1, seconds: 28 }); ${QUIP}st.screen = "pregate"; `, air = (id) => `${PLAY}Golf.press(); Golf.round.swing(1, 0); ${go(50)}clearLines(); st.chaosMini = createMinigameInstance("${id}", { worldId: 1, seconds: 10 }); st.screen = "chaos"; `;
for (const id of ['pong', 'breakout', 'catch', 'flappy', 'memory', 'rps', 'tetris', 'ttt', 'twentyforty', 'tax_shelter_tetris', 'stealth_mode', 'pivot_roulette']) page(`cabinet, ${id}`, `${RUN}st.screen = "arcade"; startArcade(ARCADE_GAME_IDS.indexOf("${id}")); clearLines(); ${run('arcadeMini', 200)}`);
page('cabinet, before', RUN + 'st.screen = "arcade"; startArcade(1); clearLines(); st.arcadeMini.update(1 / 60);'); page('warm-up', warm('breakout') + run('pregateMini', 200)); page('warm-up, before', warm('memory')); page('review in mid-air', air('rps') + run('chaosMini', 120)); page('review in mid-air, before', air('ttt')); page('drill', `${RUN}st.screen = "training"; startDrill(0); ${run('trainingMini', 200)}`); page('drill, before', RUN + 'st.screen = "training"; startDrill(3);');

// ── what the dice pick from ───────────────────────────────────────────────────────────────
/** One feud, two at once, and so on up to all eleven; and what can come up as a line on top of a page. What the Architect says is not in it: he speaks beside the card of a hole. */
const FEUDING = ['Object.keys(FACTIONS)', 'Object.keys(st.ledger).forEach((key, n) => { st.ledger[key] = n <= i ? -80 : 0; });'], LINES = `[...POWERUPS, ...st.equipment].map(item => item.name + ': ' + item.desc).concat(Object.entries(ARCHETYPE_VOICE_BUNDLES).flatMap(([id, { brag }]) => brag.map(line => ARCHETYPE_STATS[id].name + ' joins and waits on the bench. "' + line + '"')),
  Object.values(ARCHETYPE_STATS).map(who => who.name + ' is let go, and sues. The settlement: −$12,345'), STRATEGY_CARDS.map(card => card.title + ': ' + inWords(card)), WORLDS.slice(1).map(w => \`World \${w.id} is locked. Still needed: \${worldNeeds(w.id).map(n => n.text).join(', ')}\`), PITCH_DECK.flatMap(p => Object.values(p.branches || p.outcomes)).map(deal => deal.text),
  PIVOT_OPTIONS.map(o => 'The firm is now ' + o.name + ': ' + inWords(o)), Object.keys(FACTIONS).flatMap(key => ['BLOOD FEUD with ' + FACTIONS[key].name + '. ' + FACTION_CRISIS_LINES[key], 'Feud over: ' + FACTIONS[key].name + '. ' + FACTION_RECOVERY_LINES[key]]), DIALOGUE.quarters.map(line => 'Quarter 12. ' + line), DIALOGUE.audit.map(line => 'Audit: −$12,345. ' + line),
  MILESTONE_DEFS.map(m => m.label + ': ' + m.text), "Could not save: this browser's storage is full or blocked. The run lasts until the tab is closed.").filter((line, i, all) => all.indexOf(line) === i)`;
/** The lists of which a page shows one thing at a time: [the page, the list, how one of them, `it`, number `i`, comes onto the page]. Whoever has looked at the page once has not seen the others. */
export const LISTS = {
  'the job fair': ['jobfair', 'Object.entries(ARCHETYPE_VOICE_BUNDLES).flatMap(([id, { brag }]) => [ARCHETYPE_STATS[id].quote, ...brag].map(line => ({ id, line, cost: 1000, signingBonus: 549 }))).map((_, n, all) => all.slice(n * 9, n * 9 + 9)).filter(nine => nine.length)', 'drawScreen(); st.jobOffers = it;'],
  'people out of an upload': ['jobfair', '["my-app", "the-whole-thing-rewritten-in-one-weekend", "everything that was ever on the desktop of the old computer"].map(name => generateRepoEntities({ name, count: 99, langs: { TypeScript: 9, JavaScript: 8, Python: 7 } }).hires)', 'registerRepoHires(it); drawScreen(); st.jobOffers = it.map(({ id }) => ({ id, line: getJobOfferLine(id), cost: 1000, signingBonus: 549 }));'],
  'names of folders': ['repo', '[1, 2, 3].map(n => `the-whole-thing-rewritten-in-one-weekend-and-then-once-more-for-the-investors-${n}`).concat("my-app", "the whole thing, rewritten ".repeat(7).trim())', 'st.uploadedRepos[3].name = it;'],
  'the bench': ['bench, a full team', 'Object.entries(ARCHETYPE_VOICE_BUNDLES).flatMap(([id, b]) => [...b.praise, ...b.taunt, b.vulnerability].map(line => `${ARCHETYPE_STATS[id].name}: "${line}"`))', 'Object.assign(TALK, { id: st.roster[0], text: it, until: 1e9 });'],
  'pitches': ['pitch', 'PITCH_DECK', 'st.currentPitch = it;'], 'letters': ['bureaucracy', 'BUREAUCRACY_EVENTS', 'st.currentBureaucracyEvent = it;'], 'pivots': ['pivot', 'PIVOT_OPTIONS', 'st.pivotPick = i;'], 'feuds on the pivot table': ['pivot, in a crisis', ...FEUDING], 'feuds of the firm': ['golf, the firm in a feud', ...FEUDING], 'spoons': ['spoon', 'CEREMONIAL_SPOONS', 'st.currentSpoon = it;'],
  'reviews': ['review', 'QUARTERLY_TEMPLATES', 'st.currentReviewTemplate = it; st.currentReviewVoiceLine = CHARACTER_CONVERSATIONS.map(c => c.lines).reduce((a, b) => (JSON.stringify(b).length > JSON.stringify(a).length ? b : a));'], 'voices in a review': ['review', '[...CHARACTER_CONVERSATIONS.map(c => c.lines), ...Object.values(DIALOGUE_POOLS).flatMap(p => Object.values(p).flat())]', 'st.currentReviewVoiceLine = it;'],
  'the roll call': ['ipo, roll call', 'Object.keys(FACTIONS).flatMap((key, at) => [80, 0, -80].map(v => ({ key, at, v })))', 'st.ledger[it.key] = it.v; st.ipoIndex = it.at;'], 'milestones': ['epilogue', '[EPILOGUE_MILESTONES, []]', 'st.gameOverCeremony.epilogue.milestones = it;'], 'verdicts': ['gameover, the verdict', '[...IDENTITY_TABLE, IDENTITY_TABLE_DEFAULT]', 'st.gameOverCeremony.identity = it;'],
  'notes of the Architect': ['menu, a run', 'ARCHITECT_FOOTNOTES', 'st.footnoteState = { unlocked: [it.id], unread: [] };'], 'news on the menu': ['menu, a run', '[...new Set(PITCH_DECK.flatMap(p => Object.values(p.branches || p.outcomes)).map(deal => deal.text))]', 'st.storyLog = [it];'], 'mottoes on the menu': ['menu, no run', 'DIALOGUE.marquee', 'st.time = i * 5 + 1;'],
  'the board': ['golf, the board', '[...BOARDROOM_LINES_V2.map(formatBoardroomLine), ...DIALOGUE.board]', 'st.boardMessage = `${it} Everyone nodded like they understood the dashboard.`;'],
  'what moved a faction': ['golf, the ledger', 'Object.entries(LEDGER_FLAVOR_POOLS).flatMap(([key, { up, down }]) => [...up, ...down].map(text => ({ key, text })))', 'st.ledger[it.key] = 0; st.ledgerNotes[it.key] = { delta: -12, text: it.text }; ledgerPick = it.key;'],
  'tips of the caddies': ['settings', 'CADDIES.flatMap(caddy => caddy.tips.map((_, n) => ({ caddy, time: n * 4 + 1 })))', 'Object.assign(st, it);'], 'tips in the firm': ['golf, the firm', 'CADDIES.flatMap(caddy => caddy.tips.map((_, n) => ({ caddy, time: n * 4 + 1 })))', 'Object.assign(st, it, { pivotHistory: [PIVOT_OPTIONS[i % PIVOT_OPTIONS.length]] });'],
  'hole cards': ['golf, card', 'DIALOGUE.loading', 'st.currentWorld = 1 + i % WORLDS.length; st.totalHolesCleared = 9 * DIALOGUE.loading.length + i - st.golf.number * 7 - st.currentWorld * 5;'], 'result cards': ['golf, result', 'RIVALS.filter(Boolean).flatMap(r => [r.win, r.lose].map(line => ({ who: r.who, line })))', 'Golf.result.rival = { ...it, strokes: 5, state: "won" };'],
  'before a game': ['cabinet, before', 'ARCADE_GAME_IDS.flatMap((id, n) => QUIPS[id].map(said => [n, said]))', 'startArcade(it[0]); st.arcadeMini.announcer = it[1]; clearLines();'], 'how a game goes': ['cabinet, before', 'ARCADE_GAME_IDS', 'startArcade(i); beginMini(st.arcadeMini); clearLines();'], 'after a game': ['arcade, result', 'ARCADE_GAME_IDS.flatMap(id => [...WIN_FLAVOR[id], ...LOSS_FLAVOR[id]])', 'st.arcadeEnd = { line: it, won: true, record: true, at: 0 };'],
  'clocks': ['cabinet, before', 'ARCADE_GAME_IDS.flatMap((_, n) => TIMER_VARIATIONS.map(clock => [n, clock]))', 'startArcade(it[0]); clearLines(); st.arcadeMini.clock = it[1]; beginMini(st.arcadeMini); for (let n = 0; n < 130; n++) st.arcadeMini.update(1 / 60);'],
  'lines over a page': ['shop, to keep', LINES, 'clearLines(); BAND.rest = 0; sayLine(it); updateBand(0.5); updateBand(0.5);'],
  'watch mode': ['watch, match', '[...WATCH_COMMENTARY_A, ...WATCH_COMMENTARY_B]', 'st.watch.commentary = it;'], 'strategies': ['worldmap', 'STRATEGY_CARDS', 'st.strategyOffers = [0, 1, 2].map(n => STRATEGY_CARDS[(i + n) % STRATEGY_CARDS.length]);'],
  'words over the course': ['golf, toast', 'Object.values(GolfCourse.STYLES).flatMap(s => [[`IN THE ${s.water}`, "+1 stroke. Drop beside it"], [s.sand, "188 YARDS   264 YARDS to go"]])', 'Golf.say(it[0], it[1], "#4fc3f7", 2.2); Golf.toast.t = 0.8;'], 'scores': ['golf, big word', '[-3, -2, -1, 0, 1, 2, 3].map(overPar => ({ overPar })).concat({ ace: true }, { pickedUp: true }).map(Golf.scoreName)', 'Golf.word = { text: it[0], sub: "from 134 FT", color: it[1], t: 0.8 };'],
};

// ── what can be wrong with a picture ──────────────────────────────────────────────────────
const W = 750, H = 560, round = (e) => [e.x, e.y, e.w, e.h].map(Math.round).join(' '), short = (e) => `"${e.text.length > 44 ? `${e.text.slice(0, 43)}…` : e.text}" at ${round(e)}`;
const seen = (e) => { if (!e.clip) return e; const x = Math.max(e.x, e.clip.x), y = Math.max(e.y, e.clip.y); return { ...e, x, y, w: Math.min(e.x + e.w, e.clip.x + e.clip.w) - x, h: Math.min(e.y + e.h, e.clip.y + e.clip.h) - y }; };
const touch = (a, b, by = 2) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > by && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > by, holds = (f, e, by = 1) => f.x <= e.x + by && f.y <= e.y + by && f.x + f.w >= e.x + e.w - by && f.y + f.h >= e.y + e.h - by, on = (f, x, y) => f.x <= x && f.y <= y && f.x + f.w >= x && f.y + f.h >= y;
/** [red, green, blue, how solid] of a colour, or null for a gradient. */
const parts = (c) => { if (typeof c !== 'string') return null; if (c[0] === '#') return [...(c.length < 6 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), 1]; const n = (c.match(/[\d.]+/g) || []).map(Number); return n.length > 2 ? [n[0], n[1], n[2], n[3] ?? 1] : null; };
const solid = (f) => f.alpha * (f.kind === 'image' ? 1 : parts(f.color)?.[3] ?? 1), covers = (e) => e.kind === 'fill' || e.kind === 'image';
/** A text to be read: not a picture out of the font, not a word that floats up from a game and is gone at once, and not the shadow a title throws. */
export const reads = (log) => log.filter((e, i) => e.kind === 'text' && e.alpha > 0.02 && /[\p{L}\p{N}]/u.test(e.text) && !/^[+−]\d+$/.test(e.text) && !log.slice(i + 1, i + 3).some(n => n.kind === 'text' && n.text === e.text && n.x !== e.x && Math.hypot(n.x - e.x, n.y - e.y) < 8));

/** What is cut off, covered, or lies on something else. → [what is wrong, …] */
export function faults(log) {
  const wrong = new Set(), before = [], text = new Set(reads(log)); let floor = 0; log.forEach((f, i) => { if (f.kind === 'fill' && f.w >= W - 12 && f.h >= H - 12 && solid(f) > 0.9) floor = i; });      // the last plate over everything: what lies below it is not on the page any more
  const numbers = log.findIndex(f => f.kind === 'fill' && f.x === 0 && f.y === 0 && f.w === W && f.h > 40 && f.h < 70);      // on the course the numbers begin with the bar at the top: what was painted before it stands in the landscape
  log.forEach((e, i) => {
    if (i < floor || !text.has(e)) return; const v = seen(e); if (v.w <= 0 || v.h <= 0) return;
    const above = log.slice(i + 1).filter(f => covers(f) && solid(f) > 0.45).map(seen).filter(f => touch(f, v)); if (above.some(f => f.w > W / 2 && f.h > H / 2 && holds(f, v))) return;           // all of it is under a layer that was laid on top, over the page or over a cabinet
    if (i < numbers && above.some(f => holds(f, v))) return;                                                                   // a word in the landscape, such as the name over a ball, may be behind a plate with numbers, as the ball is
    for (const f of above) if (holds(f, v)) wrong.add(`${short(v)} lies under a box at ${round(f)}`); else if (f.w > 9 && f.h > 9) wrong.add(`${short(v)} is covered in part by a box at ${round(f)}`);
    if (e.x < -1 || e.x + e.w > W + 1 || (!e.clip && (e.y < -1 || e.y + e.h > H + 1))) wrong.add(`${short(e)} reaches over the edge of the page`); if (e.clip && (e.x < e.clip.x - 1 || e.x + e.w > e.clip.x + e.clip.w + 1)) wrong.add(`${short(e)} is cut off at the side`); if (e.text.endsWith('…')) wrong.add(`${short(e)} is shortened`);
    const boxes = e.turned ? [] : log.slice(floor, i).filter(f => f.kind === 'fill' && f.w > 20 && f.w < W - 12 && f.h > 12 && f.h < H - 12).map(f => (f.clip === e.clip ? f : seen(f))), own = boxes.findLastIndex(f => on(f, e.x + e.w / 2, e.y + e.h / 2)), box = boxes[own];      // the box it stands in; those that were painted after it stand beside it
    if (box && (e.x < box.x - 1 || e.x + e.w > box.x + box.w + 1)) wrong.add(`${short(e)} is wider than its box at ${round(box)}`); if (box && (e.y < box.y + 0.75 || e.y + e.h > box.y + box.h - 0.75)) wrong.add(`${short(e)} stands on the edge of its box at ${round(box)}`); for (const f of boxes.slice(own + 1)) if (touch(f, { ...e, x: e.x - 3, w: e.w + 6 })) wrong.add(`${short(e)} touches the box beside it at ${round(f)}`);
    for (const o of before) if (touch(o, v)) wrong.add(`${short(o)} and ${short(v)} lie on each other`); before.push(v);
  });
  return [...wrong];
}

const light = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }, ratio = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/**
 * Every text that stands out less than `least` to 1 from what is painted right under it (the ratio the web's rules for accessibility use), or from its rim if it has one. A text over a picture needs a rim.
 * glass: there it may also be the glass between the two that makes the text stand out. What the picture looks like is not known here, and another world has another one: so the worst that could be counts, from black to white.
 */
export function faint(log, least, glass = false) {
  const weak = new Set(), text = new Set(reads(log)), mix = (under, p, a) => under.map((v, k) => v + (p[k] - v) * a);
  log.forEach((e, i) => {
    if (!text.has(e)) return; const x = e.x + e.w / 2, y = e.y + e.h / 2; if ((e.clip && !on(e.clip, x, y)) || log.slice(i + 1).some(f => covers(f) && solid(f) > 0.6 && holds(f, e, 2))) return; let under = [[0, 0, 0]], picture = false;
    for (const f of log.slice(0, i)) { if (!covers(f) || !on(f, x, y) || (f.clip && !on(f.clip, x, y))) continue; const p = f.kind === 'fill' && parts(f.color); if (!p) { picture = true; under = [[0, 0, 0], [255, 255, 255]]; continue; } const a = p[3] * f.alpha; if (a > 0.985) picture = false; under = under.map(u => mix(u, p, a)); }
    const p = parts(e.color), line = log[i - 1], edge = line?.kind === 'outline' && line.text === e.text && line.x === e.x && line.y === e.y && parts(line.color), rim = edge && edge[3] * line.alpha > 0.85, ink = (u) => mix(u, p, p[3] * e.alpha), worst = () => (new Set(under.map(u => light(ink(u)) > light(u))).size > 1 ? 1 : Math.min(...under.map(u => ratio(ink(u), u))));      // lighter than the one and darker than the other: some picture in between is just as light as the text
    const got = !p ? 1 : rim ? ratio(p, edge) : picture && !glass ? 1 : worst(); if (got < least) weak.add(`${short(e)} stands out only ${got.toFixed(1)} : 1${picture && !rim ? ' (it lies on a picture without a rim)' : ''}`);
  });
  return [...weak];
}

/** The game, but it builds the same hole only once: that is what takes long, and all pages of the course stand on one. */
export function openPages(options) {
  const stage = openStage(options); stage.run(`{ const once = (box, name, key) => { const make = box[name], kept = new Map(); box[name] = (...a) => { const k = key(...a); if (!kept.has(k)) kept.set(k, make(...a)); return kept.get(k); }; };
    once(GolfCourse, 'build', (...a) => a.join()); once(GolfRound, 'playOut', (o) => [o.seed, o.skill].join()); once(GolfHud, 'maps', (hole) => hole); }`); return stage;
}
/** Opens a page, at the usual size. */
export function openPage(stage, name) { stage.roll(7); stage.run(`Object.assign(st.settings, defaultSettings(), { level: 'normal' }); FLOW.key = FLOW.want = ''; UI.mark = null; st.mouseX = st.mouseY = -99; ${PAGES[name]}`); }
/** Looks at the page that is open from its beginning to its end, and gets on with the button DOWN. line: something is said meanwhile. look(log, at) gets every picture, and how far down the page it is. → how far the page scrolls */
export function tour(stage, { large = false, contrast = false, line = false }, look) {
  stage.roll(9); stage.run(`Object.assign(st.settings, { large: ${large}, contrast: ${contrast} }); FLOW.key = ''; ${line ? `clearLines(); BAND.rest = 0; sayLine(${LINES}.reduce((a, b) => (b.length > a.length ? b : a))); updateBand(0.5); updateBand(0.5); ` : ''}drawScreen(); drawScreen(); FLOW.at = 0`); const most = stage.run('FLOW.live ? FLOW.most : 0');
  for (let at = 0; ;) { const log = stage.draw('drawScreen()'); look(log, at); if (at >= most) return most; const down = log.filter(e => e.text === 'DOWN').pop(), to = stage.run(`${down ? `UI.click(${down.x + down.w / 2}, ${down.y + down.h / 2})` : ''}; FLOW.at`); if (!(to > at)) throw new Error(`the button DOWN leads from ${at} to ${to} of ${most}`); at = to; }
}
/** Every page once more as somebody sees it whose browser cannot get at the font of the game (it takes one with wider letters) nor at a single picture. → the words that do not stand where they stand otherwise, or need more room, as "page: what", and how many there were */
export function bare() {
  const rich = openPages(), poor = openPages({ letter: 0.6, pictures: false }), moved = new Set(); let texts = 0;
  for (const name of Object.keys(PAGES)) for (const large of [false, true]) {
    const [want, got] = [rich, poor].map(s => { const all = new Map(); openPage(s, name); try { tour(s, { large }, (log, at) => { for (const e of log) if (e.kind === 'text') { const key = `${at} ${e.text}`; if (all.has(key)) all.get(key).push(e); else all.set(key, [e]); } }); } catch (err) { moved.add(`${name}: ${err.message}`); } return all; });
    const said = rich.run('BAND.now ? BAND.now.text : ""');                                                                   // what somebody says takes the room of the portrait beside it when there is none
    for (const [key, all] of want) for (const e of all) { texts++; if (!said.includes(e.text) && !got.get(key)?.some(g => g.x > e.x - 0.6 && g.x + g.w < e.x + e.w + 0.6 && Math.abs(g.mid - e.mid) < 0.6)) moved.add(`${name}, ${large ? 150 : 100} %: ${short(e)}`); }
  }
  return { moved: [...moved], texts };
}
/** This one runs inside the game, on the page that is open: is a click in the middle of every button meant for that button? Do TAB, and on the menu the arrows, reach all of them and bring them into sight whole? */
function walk() {
  const wrong = new Set(), name = (b) => `"${b.key || b.who || ''}" at ${[b.x, b.y, b.w, b.h].map(Math.round).join(' ')}`, look = () => { drawScreen(); return UI.list.filter(b => b.w > 0); };
  const whole = (b) => { const s = UI.spot(b), high = b.at && !s.fixed ? Math.min(FLOW.room, s.h * LARGE.k) : b.h; if (b.h < high - 1) wrong.add(`of the button ${name(b)} only ${Math.round(b.h)} of ${Math.round(high)} come into sight`); }; FLOW.at = 0; UI.mark = null;
  for (const b of look()) { const hit = UI.hit(b.x + b.w / 2, b.y + b.h / 2); if (!UI.same(UI.spot(hit), UI.spot(b))) wrong.add(`a click in the middle of the button ${name(b)} is taken by ${name(hit)}`); if (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H) wrong.add(`the button ${name(b)} reaches over the edge`); }
  if (UI.walks()) { const n = UI.stops().length, met = new Set(); for (let i = 0; i < n; i++) { UI.tab(1); look(); const b = UI.marked(); if (b) { met.add(UI.stops().indexOf(b)); whole(b); } } if (met.size < n) wrong.add(`TAB finds only ${met.size} of ${n} buttons`); }
  if (st.screen === 'menu' && FLOW.live) for (const _ of getMenuItems()) { KEYS.menu({ key: 'ArrowRight' }); look(); const { action } = getMenuItems()[st.menuIndex], b = look().find(b => b.who === action); if (b) whole(b); else wrong.add(`the arrows go to "${action}", and it is not in sight`); }
  return [...wrong];
}
/** This one runs inside the game too: the buttons under the line that is up. Whoever taps the line to put it away would press them. (The box of a line begins 14 above it: that is where it slides in from.) */
export function hidden() { const { x, y, w, h } = BAND.box; return UI.list.filter(b => b.w > 0 && b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > Math.max(0, y + 14)).map(b => `the button "${b.key || b.who || ''}" at ${[b.x, b.y, b.w, b.h].map(Math.round).join(' ')} lies under the line`); }
/** What is wrong with a picture in the usual colours, at either size. Those are nobody's choice for better reading, so 3 to 1 is enough there; and a single letter is a sign: the key of a field, or the face of somebody who has none. */
const usually = (log) => [...faults(log), ...faint(log, 3, true).filter(what => !/^"."/u.test(what))];
/** Over a ball in the air a line is short on purpose, at every size: the rest of it stands under WHAT WAS SAID. */
const meant = (name, what) => name === 'golf, flight' && what.endsWith('is shortened');
/** Every page at the usual size and with LARGE TEXT, without and with HIGH CONTRAST. → what is wrong with them, as lists of "page: what", how many texts were looked at, and how many pages with a line up. usual: at the usual size and in the usual colours, also while a line is up */
export function inspect(stage) {
  const found = { usual: [], laid: [], small: [], lost: [], faint: [], texts: 0, under: 0 }, tell = (list, name, all) => { for (const what of new Set(all)) found[list].push(`${name}: ${what}`); };
  for (const name of Object.keys(PAGES)) {
    try {
      const px = [99, 99], weak = [], bad = [], whole = new Map(); let least = 99; openPage(stage, name);
      for (const large of [false, true]) tour(stage, { large, contrast: true }, (log) => { const all = reads(log); found.texts += all.length; least = Math.min(least, all.length); for (const e of all) px[+large] = Math.min(px[+large], e.px); weak.push(...faint(log, 7).map(what => `${what}, at ${large ? 150 : 100} %`)); });
      tour(stage, { large: true }, (log, at) => { bad.push(...usually(log)); for (const e of reads(log)) if (e.clip) { const key = `"${e.text}" at ${Math.round(e.x)} ${Math.round(e.y + at)}`; whole.set(key, whole.get(key) || holds({ ...e.clip, x: e.x, w: e.w }, e)); } });
      for (const [key, seen] of whole) if (!seen && name !== 'credits') bad.push(`${key} is never seen whole`);                              // the credits roll by themselves
      if (least < 2) bad.push(`shows only ${least} texts`);
      tell('laid', name, bad.filter(what => !meant(name, what)));
      if (px[1] < px[0] * 1.5 - 0.05) tell('small', name, [`the smallest letters are ${px[1].toFixed(1)} high, and ${px[0].toFixed(1)} at the usual size`]); tell('faint', name, weak); tell('lost', name, stage.run(`(${walk})()`));
      stage.run('FLOW.at = 0; drawScreen()'); stage.fire('document', 'keydown', { key: 'PageDown' }); const { most, at, room } = stage.run('({ most: FLOW.live ? FLOW.most : 0, at: FLOW.at, room: FLOW.room })'); if (most && !(at > 0 && at < room)) tell('lost', name, [`the key PAGE DOWN goes ${Math.round(at)} on, and ${Math.round(room)} are in sight`]);
      const usual = [], said = []; openPage(stage, name); tour(stage, {}, (log) => { usual.push(...usually(log)); }); tour(stage, { line: true }, (log) => { if (stage.run('BAND.box')) { found.under++; said.push(...usually(log), ...stage.run(`(${hidden})()`)); } }); tell('usual', name, usual.filter(what => !meant(name, what))); tell('usual', `${name}, while a line is up`, said.filter(what => !usual.includes(what) && !meant(name, what)));
    } catch (err) { tell('laid', name, [err.message]); }
  }
  return found;
}
const wordsOf = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []);
/** What is written on a picture, in its order. A line may be nothing but "+15"; UP and DOWN stand under a page that scrolls, and belong to nothing on it. */
const told = (log) => { const text = new Set(reads(log)); return log.filter(e => (text.has(e) || (e.kind === 'text' && /^[+−]\d+$/.test(e.text))) && e.text !== 'UP' && e.text !== 'DOWN').map(e => e.text).join(' ') + ' '; };
/** The sentences of a thing that begin on a page with their first four words and do not go on to their end. A sentence counts up to a place that is filled in later, such as {X}. */
export function unfinished(written, thing) {
  const plain = (text) => ` ${(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).join(' ')} `, page = plain(written), all = (v) => (typeof v === 'string' ? [v.split('{')[0]] : v && typeof v === 'object' ? Object.values(v).flatMap(all) : []);
  return all(thing).filter(text => { const own = plain(text); return page.includes(own.split(' ').slice(0, 5).join(' ') + ' ') && !page.includes(own); });
}
/** Every single thing of the LISTS on its page, at the usual size and with LARGE TEXT and HIGH CONTRAST. → what is wrong (usual: at the usual size and in the usual colours; wrong: with both settings) and what is too faint with them, as "list: what", and how many things there were */
export function recite(stage) {
  const usual = [], wrong = [], weak = []; let count = 0;
  for (const [name, [page, list, put]] of Object.entries(LISTS)) {
    const plain = new Set(), bad = new Set(), pale = new Set(), met = [new Set(), new Set()];
    try {
      openPage(stage, page); const n = stage.run(`(${list}).length`); count += n;
      for (let i = 0; i < n; i++) {
        const text = ['', ''], it = stage.run(`{ const i = ${i}, it = (${list})[i]; ${put} JSON.stringify(it) || 'null'; }`), own = wordsOf(it);
        tour(stage, {}, (log) => { text[0] += told(log); for (const what of usually(log)) plain.add(what); });
        tour(stage, { large: true, contrast: true }, (log) => { text[1] += told(log); for (const what of faults(log)) bad.add(what); for (const what of faint(log, 7)) pale.add(what); });
        text.forEach((t, k) => { met[k].add(t); for (const s of unfinished(t, JSON.parse(it))) [plain, bad][k].add(`of number ${i + 1} the sentence "${s.slice(0, 50)}…" does not go on to its end`); }); const [here, large] = text.map(wordsOf), lost = [...own].filter(word => large.has(word) && !here.has(word)); if (lost.length && !/ and \d+ more /.test(text[0])) plain.add(`of number ${i + 1} the words "${lost.slice(0, 6).join(' ')}" are missing, and with LARGE TEXT they are there`);
      }
      [plain, bad].forEach((all, k) => { if (met[k].size < n) all.add(`only ${met[k].size} of ${n} come onto the page`); });
    } catch (err) { bad.add(err.message); }
    for (const [to, all] of [[usual, plain], [wrong, bad], [weak, pale]]) to.push(...[...all].map(what => `${name}: ${what}`));
  }
  return { usual, wrong, weak, told: count };
}
