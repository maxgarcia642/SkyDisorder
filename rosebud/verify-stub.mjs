// Stub harness: executes the scripts of index.html, in their order, under a minimal DOM/canvas/WebAudio stub,
// ticks the loop, visits every menu screen, and reports runtime errors.
// Run: node rosebud/verify-stub.mjs   (from the repo root or rosebud/)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import vm from 'vm';
import { openStage } from './tests/stage.mjs';
import { openPages, openPage, inspect, recite, bare, hidden, faults, faint, unfinished } from './tests/pages.mjs';
import { PLAYED, measure, watch } from './tests/players.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const page = readFileSync(join(here, 'index.html'), 'utf8');
const files = [...page.matchAll(/<script src="\.\/([^"]+)" defer>/g)].map(m => m[1]);

const noop = () => {};
const gradientStub = { addColorStop: noop };
const ctx2d = new Proxy({}, {
  get(t, prop) {
    if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradientStub;
    if (prop === 'measureText') return () => ({ width: 10 });
    if (prop === 'getImageData' || prop === 'createImageData') return (...a) => ({ width: a.at(-2), height: a.at(-1), data: new Uint8ClampedArray(4 * a.at(-2) * a.at(-1)) });
    return noop;
  },
  set() { return true; }
});

function makeElement(tag = 'div') {
  return {
    tagName: tag,
    style: { cssText: '' },
    width: 0, height: 0, naturalWidth: 1, complete: true, value: '',
    getContext: kind => (kind === '2d' ? ctx2d : null),   // no WebGL here: the golf draws its flat view from above
    appendChild: noop, insertBefore: noop, removeChild: noop, remove: noop,
    addEventListener: noop, removeEventListener: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 750, height: 560 }),
    toDataURL: () => 'data:,', click: noop,
    firstChild: null, classList: { add: noop, remove: noop },
    files: [],
  };
}

class ImageStub {
  constructor() { this.complete = true; this.naturalWidth = this.naturalHeight = 1; }
  set src(v) { this._src = v; }
  get src() { return this._src; }
  addEventListener() {}
}

class AudioNodeStub {
  constructor() { this.gain = { value: 1, setValueAtTime: noop, linearRampToValueAtTime: noop, exponentialRampToValueAtTime: noop, cancelScheduledValues: noop }; this.frequency = { value: 0 }; }
  connect() {} start() {} stop() {}
}
class AudioContextStub {
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; this.made = 0; }
  createGain() { return new AudioNodeStub(); }
  createOscillator() { this.made++; return new AudioNodeStub(); }
  createBuffer(channels, length) { return { getChannelData: () => new Float32Array(length), copyToChannel: noop }; }
  createBufferSource() { return Object.assign(new AudioNodeStub(), { playbackRate: { value: 1 } }); }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}

const store = {};
const errors = [];
const sandbox = {
  console: { log: noop, warn: noop, error: (...a) => errors.push(a.join(' ')) },
  window: null,
  document: {
    getElementById: id => makeElement(id),
    createElement: tag => makeElement(tag),
    addEventListener: noop,
    readyState: 'complete',
  },
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  },
  Image: ImageStub,
  performance: { now: () => Date.now() },
  requestAnimationFrame: cb => setTimeout(() => cb(Date.now()), 0),
  setTimeout, setInterval: (fn) => 0, clearInterval: noop, clearTimeout,
  AudioContext: AudioContextStub,
  navigator: { userAgent: 'stub' },
  Math, JSON, Object, Array, Set, Map, Promise, Date, String, Number, Boolean, RegExp, Error, Uint8ClampedArray, Proxy, Reflect,
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.devicePixelRatio = 1;
sandbox.window.devicePixelRatio = 1;
sandbox.window.AudioContext = AudioContextStub;
sandbox.window.addEventListener = noop;

const context = vm.createContext(sandbox);
try {
  for (const f of files) vm.runInContext(readFileSync(join(here, f), 'utf8'), context, { filename: f });
  console.log(`LOAD: OK — ${files.length} files, no exceptions at top-level execution`);
} catch (err) {
  console.log('LOAD FAILED:', err.stack || err.message);
  process.exit(1);
}

// Pull internals out for the census + screen smoke test
const probe = vm.runInContext(`({
  st, POWERUPS, ARCADE_GAME_IDS, getMenuItems, refreshJobOffers, startNewRun, drawScreen, updateAll,
  createWatchMatch, placeWatchBet, updateWatch, watchBall, WATCH, createMinigameInstance, onMinigameResolve, finishReview, MINI_WINDOW, scoreToPerformance, perfToScalar,
  footnotePage, scrollFootnotes, ARCHITECT_FOOTNOTES, NOTES, musicTick, startMusic, saveRun, loadRun, getFreshState, UI, Golf, W, H,
  changesOf, applyChoice, FACTIONS, loadMeta, META_KEY, resolvePostHole, soundWatch, startArcade, leaveArcadeGame,
  BAND, sayLine, catchLines, clearLines, updateBand, bandLife, finishHole, dismissLine, saidPage, UNSAVED, saveMeta, AC, MUSIC, ensureAudio, hushAudio, ARCHETYPE_STATS, startWarmup, droneFaint, apart, wrapLines, menuAction, QUARTERLY_TEMPLATES
})`, context);

const results = [];
const check = (name, fn) => {
  try { fn(); results.push(['PASS', name]); }
  catch (e) { results.push(['FAIL', `${name} — ${e.message}`]); }
};

check('menu items form an exact 2-col grid (even count = 12)', () => {
  const n = probe.getMenuItems().length;
  if (n !== 12) throw new Error(`expected 12, got ${n}`);
});
check('powerup catalog has 8 entries', () => {
  if (probe.POWERUPS.length !== 8) throw new Error(`got ${probe.POWERUPS.length}`);
});
check('arcade lists 12 games incl. GP-8 variants', () => {
  if (probe.ARCADE_GAME_IDS.length !== 12) throw new Error(`got ${probe.ARCADE_GAME_IDS.length}`);
  for (const v of ['tax_shelter_tetris', 'stealth_mode', 'pivot_roulette'])
    if (!probe.ARCADE_GAME_IDS.includes(v)) throw new Error(`missing ${v}`);
});
check('the footnote page scrolls to the end of its last note', () => {
  const { st, NOTES } = probe, kept = st.footnoteState;
  st.footnoteState = { unlocked: probe.ARCHITECT_FOOTNOTES.map(f => f.id), unread: [] };
  probe.scrollFootnotes(1e6);
  const { list, most } = probe.footnotePage(), last = list[list.length - 1];
  if (list.length !== 60 || most <= 0) throw new Error(`${list.length} notes, scroll range ${most}`);
  if (last.y + last.h - st.footnoteLedgerScroll > NOTES.h) throw new Error('the last note is cut off');
  st.footnoteState = kept; st.footnoteLedgerScroll = 0;
});
check('job fair produces 9 offers with stable cached lines', () => {
  probe.refreshJobOffers();
  const offers = probe.st.jobOffers;
  if (offers.length !== 9) throw new Error(`got ${offers.length}`);
  if (!offers.every(o => typeof o.line === 'string')) throw new Error('missing cached line');
});
check('watch balls stay inside the field, and a match ends', () => {
  const { st, WATCH } = probe;
  for (let round = 0; round < 10; round++) {
    probe.createWatchMatch(); probe.placeWatchBet(0, null);
    for (let i = 0; i < 3000 && st.watch.phase === 'sim'; i++) {
      probe.updateWatch(1 / 60);
      for (const shot of [0, 1]) {
        const { x, y } = probe.watchBall(st.watch, shot);
        if (x < WATCH.x || x > WATCH.x + WATCH.w || y < WATCH.y || y > WATCH.y + WATCH.h) throw new Error(`ball out of the field: ${x}, ${y}`);
      }
    }
    if (st.watch.phase !== 'result') throw new Error('the match never ended');
  }
});
check('every menu screen draws, and every button lies on the canvas', () => {
  const { st, UI, W, H } = probe;
  for (const s of ['menu', 'worldmap', 'jobfair', 'bench', 'training', 'arcade', 'watch', 'repo', 'shop', 'settings', 'said', 'leaderboard', 'credits', 'footnotes']) {
    st.screen = s; probe.drawScreen();
    const out = UI.list.filter(b => b.w > 0 && (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H));
    if (out.length) throw new Error(`${s}: ${out.length} buttons reach over the edge`);
    if (!UI.list.length) throw new Error(`${s}: nothing to press`);
    if (s !== 'menu' && !UI.list.some(b => b.key.split('|').includes('Escape'))) throw new Error(`${s}: Escape does not lead out`);
  }
  st.screen = 'menu';
});
check('a game\'s score survives the way through its performance', () => {
  for (let s = 0; s <= 100; s += 5) if (Math.abs(probe.perfToScalar(probe.scoreToPerformance(s)) - s) > 0.01) throw new Error(`${s} came back as ${probe.perfToScalar(probe.scoreToPerformance(s))}`);
});
check('all 12 games report { engineId, variantId, performance, score }', () => {
  for (const id of probe.ARCADE_GAME_IDS) {
    const mini = probe.createMinigameInstance(id), { x, y, w, h, k } = probe.MINI_WINDOW, keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', '1', '5', '9'];
    for (let i = 0; i < 60 * 60 && !mini.isDone(); i++) {                                                               // keys and clicks at random, to the end
      mini.update(1 / 60); if (i % 20 === 0) mini.render(); if (i % 7) continue;
      const key = keys[i / 7 % keys.length | 0], at = { clientX: x + (i * 37 % w) * k, clientY: y + (i * 23 % h) * k };
      mini.handleInput({ type: 'keydown', key }); mini.handleInput({ type: 'mousemove', ...at }); mini.handleInput({ type: 'mousedown', ...at }); mini.handleInput({ type: 'mouseup', ...at }); mini.handleInput({ type: 'keyup', key });
    }
    if (!mini.isDone()) throw new Error(`${id} never ends`);
    const end = probe.onMinigameResolve(mini);
    if (!end.engineId || end.variantId !== id || !end.performance || !(end.score >= 0 && end.score <= 100)) throw new Error(`${id}: ${JSON.stringify(end)}`);
  }
});
check('every cabinet runs and draws in the arcade, with its bar of how far it is to a pass', () => {
  const { st } = probe;
  for (let i = 0; i < probe.ARCADE_GAME_IDS.length; i++) {
    st.screen = 'arcade'; probe.startArcade(i);
    for (let f = 0; f < 40; f++) { probe.updateAll(1 / 60); probe.drawScreen(); }
    if (st.arcadePhase !== 'play' && st.arcadePhase !== 'result') throw new Error(`${probe.ARCADE_GAME_IDS[i]}: phase ${st.arcadePhase}`);
    probe.leaveArcadeGame(); probe.drawScreen();
  }
  st.screen = 'menu';
});
check('a choice says what it will really change: nothing is promised past a floor or a ceiling', () => {
  const { st } = probe, faction = Object.keys(st.ledger)[0], short = probe.FACTIONS[faction].short, keys = ['reputation', 'hype', 'burnRate', 'money'], was = keys.map(k => st[k]), stood = st.ledger[faction];
  const choice = { effect: (s) => { s.reputation += 10; s.hype -= 5; s.burnRate -= 100; s.money += 500; }, standingMap: { [faction]: 20 } }, said = (list) => list.map(c => c.text).join(', ');
  try {
    Object.assign(st, { reputation: 97, hype: 50, burnRate: 150, money: 1000 }); st.ledger[faction] = 95;
    const before = said(probe.changesOf(choice)), expected = `reputation +3, hype −5, burn −$30, cash +$500, ${short} +5`;
    if (before !== expected) throw new Error(`it promises "${before}", not "${expected}"`);
    const words = probe.applyChoice(choice);
    if (words !== expected) throw new Error(`afterwards it reports "${words}"`);
    if (st.reputation !== 100 || st.hype !== 45 || st.burnRate !== 120 || st.money !== 1500 || st.ledger[faction] !== 100) throw new Error(`it did something else: ${[st.reputation, st.hype, st.burnRate, st.money, st.ledger[faction]]}`);
    const again = said(probe.changesOf(choice));
    if (again !== 'hype −5, cash +$500') throw new Error(`at the limits it still promises "${again}"`);
  } finally { keys.forEach((k, i) => { st[k] = was[i]; }); st.ledger[faction] = stood; }
});
check('game loop ticks 300 frames without throwing', () => {
  probe.st.screen = 'menu';
  for (let i = 0; i < 300; i++) probe.updateAll(1 / 60);
});
check('a hole is played from the tee to the result with one button', () => {
  const { st, Golf } = probe; probe.startNewRun(1);
  const frame = () => { probe.updateAll(1 / 60); probe.drawScreen(); if (st.screen === 'chaos') probe.finishReview(false); };
  for (let i = 0; i < 60 && Golf.step < Golf.READY; i++) frame();
  if (Golf.stage !== 'card') throw new Error(`expected the hole's card, got ${Golf.stage}`);
  Golf.press();
  let pressed = '';
  for (let i = 0; i < 40000 && Golf.stage === 'play'; i++) {
    const { round } = Golf, { phase, pos, plan } = round;
    if (phase === 'ready' && pressed !== `r${round.strokes}`) { pressed = `r${round.strokes}`; Golf.press(); }
    else if ((phase === 'power' && pos >= plan.power - 0.01) || (phase === 'timing' && pos <= 0.004)) Golf.press();
    frame();
  }
  if (Golf.stage !== 'result') throw new Error(`the hole never ended: stage ${Golf.stage}, phase ${Golf.round && Golf.round.phase}, ${Golf.round && Golf.round.strokes} strokes`);
  if (st.totalHolesCleared !== 1 || st.golf) throw new Error('the hole was not settled');
  if (st.money === 5000) throw new Error('the hole changed no money');
});
check('a saved run comes back as it was', () => {
  const { st } = probe, keys = ['money', 'score', 'strikes', 'holeInWorld', 'totalHolesCleared', 'toPar', 'quarterProgress', 'reputation'], was = keys.map(k => st[k]);
  probe.saveRun(); Object.assign(st, probe.getFreshState()); if (!probe.loadRun()) throw new Error('nothing was saved');
  keys.forEach((k, i) => { if (st[k] !== was[i]) throw new Error(`${k}: ${was[i]} came back as ${st[k]}`); });
});
check('six holes in a row: every visitor can be answered, and the board meets after the fifth', () => {
  const { st, Golf, UI } = probe; probe.startNewRun(1); let met = false;
  for (let i = 0; i < 200000 && st.totalHolesCleared < 6; i++) {
    probe.updateAll(1 / 60); probe.drawScreen();
    if (st.screen === 'gameover') throw new Error(`the run ended early: ${st.boardMessage}`);
    if (st.screen === 'chaos') { probe.finishReview(false); continue; }
    if (st.screen !== 'playing') { if (!(UI.key('Enter') || UI.key('1') || UI.key('Escape'))) throw new Error(`no way out of ${st.screen}`); continue; }
    if (st.boardOpen && Golf.stage === 'none') { met = true; if (!UI.key('Enter')) throw new Error('the board cannot be acknowledged'); continue; }
    if (Golf.stage !== 'play') { UI.key('Enter'); continue; }                                        // the card, the result, the door to the next world
    const { round } = Golf, { phase, pos, plan } = round;
    if (phase === 'ready' ? i % 20 === 0 : (phase === 'power' && pos >= plan.power - 0.006) || (phase === 'timing' && pos <= 0.008) || (phase === 'flight' && !round.fly.fast)) Golf.press();
  }
  if (st.totalHolesCleared < 6) throw new Error(`stuck after ${st.totalHolesCleared} holes: ${st.screen}, ${Golf.stage}, ${Golf.round && Golf.round.phase}`);
  if (!met) throw new Error('the board never met');
});
check('a bet on a match is still on after the game was closed and pays only when its side wins, and a damaged match is not taken up', () => {
  const { st, WATCH } = probe, near = { far: 5, x: WATCH.pin - 5 }, far = { far: 60, x: WATCH.pin - 60 }; let w;
  for (const winner of ['A', 'B']) {                                                                  // the bet is on A both times. Who wins is settled here and not by luck
    probe.startNewRun(1); probe.createWatchMatch(); const had = st.money, stake = 500; probe.placeWatchBet(stake, 'A');
    if (st.money !== had - stake || st.watch.phase !== 'sim') throw new Error('the bet was not placed');
    Object.assign(st, probe.getFreshState()); if (!probe.loadRun()) throw new Error('nothing was saved');
    w = st.watch; if (!w || w.phase !== 'sim' || w.bet !== stake || w.betOn !== 'A' || st.money !== had - stake) throw new Error(`the money is gone (${st.money}) and the match with it: ${JSON.stringify(w)}`);
    for (let i = 0; i < 3000 && w.phase === 'sim'; i++) { w.lands ||= winner === 'A' ? [near, far] : [far, near]; probe.updateWatch(1 / 60); }
    const due = had - stake + (winner === 'A' ? w.pays : 0);
    if (w.phase !== 'result' || (w.teamA.score > w.teamB.score) !== (winner === 'A')) throw new Error(`${winner} should have won: ${w.phase}, ${w.teamA.score} to ${w.teamB.score}`);
    if (!(w.pays > stake) || st.money !== due) throw new Error(`a bet of ${stake} on A pays ${w.pays}; ${winner} won, and that leaves ${st.money}, not ${due}`);
  }
  if (probe.soundWatch(w) !== w) throw new Error('a finished match does not pass as sound');
  for (const bad of [{ ...w, teamA: { ...w.teamA, ids: ['nobody', 'at', 'all', 'here'] } }, { ...w, hole: 2.5 }, { ...w, phase: 'sim', act: 1, lands: null }, { ...w, bet: -100 }, 'match', 7])
    if (probe.soundWatch(bad) !== null) throw new Error(`taken up although damaged: ${JSON.stringify(bad)}`);
});
check('a run that is over stays over: after the last bill no visitor comes with money', () => {
  const { st } = probe; probe.startNewRun(1); st.totalHolesCleared = 2; st.golf = null; st.money = 0; probe.resolvePostHole();       // after the second hole a pitch is due
  if (st.screen !== 'gameover' || st.currentPitch || st.runActive) throw new Error(`with no money left the screen is ${st.screen}`);
});
check('a list of discoveries that is missing or damaged does not keep the game from opening', () => {
  const key = probe.META_KEY, kept = store[key];
  try {
    for (const bad of [{ sponsors: [{ name: 'A' }] }, { hires: 'none', competitors: [null, 3, { name: 'B' }] }, 7, null]) {
      store[key] = JSON.stringify({ discovered: bad, uploadedRepos: 'x' });
      const made = probe.loadMeta(), d = made.discovered;
      for (const list of [d.sponsors, d.competitors, d.hires, made.uploadedRepos]) if (!Array.isArray(list) || list.some(v => !v || typeof v !== 'object')) throw new Error(`no clean lists out of ${JSON.stringify(bad)}`);
    }
    store[key] = JSON.stringify({ discovered: { hires: 'none', competitors: [null, { name: 'B' }] } });
    if (probe.loadMeta().discovered.competitors.length !== 1) throw new Error('what was sound in the list is lost');
  } finally { if (kept === undefined) delete store[key]; else store[key] = kept; }
});
check('nobody talks into an aim or a swing; over a flying ball a line is two lines and five seconds, a tap puts it away, and all of it can be read again', () => {
  const { st, Golf, BAND } = probe; probe.startNewRun(1); st.settings.slowText = false;
  const frame = () => { probe.updateAll(1 / 60); probe.drawScreen(); if (st.screen === 'chaos') probe.finishReview(false); };
  for (let i = 0; i < 60 && Golf.step < Golf.READY; i++) frame();
  Golf.press(); for (let i = 0; i < 600 && !(Golf.stage === 'play' && Golf.round && Golf.round.phase === 'ready'); i++) frame();
  if (Golf.stage !== 'play' || Golf.round.phase !== 'ready') throw new Error(`no golfer at the ball: ${Golf.stage}, ${Golf.round && Golf.round.phase}`);
  probe.clearLines(); BAND.log.length = 0; probe.sayLine('A word while the player is lining up.');
  for (let i = 0; i < 120; i++) { frame(); if (BAND.now) throw new Error('a line came up while the player was lining up'); }
  const long = 'The Committee for Unnecessary Synergy has reviewed this swing and asks, with all the warmth of a quarterly filing, that the ball be informed of its targets, that the wind be put on a performance plan, and that whoever is in charge of the sand be invited to a short meeting which is in fact a long meeting.';
  probe.clearLines(); probe.sayLine(long); Golf.press();
  let seen = false;
  for (let i = 0; i < 3000 && Golf.stage === 'play' && !seen; i++) {
    const { round } = Golf, { phase, pos, plan } = round;
    if (phase === 'power' || phase === 'timing') { if (BAND.now) throw new Error(`a line came up in the middle of a swing (${phase})`); if ((phase === 'power' && pos >= plan.power - 0.01) || (phase === 'timing' && pos <= 0.004)) Golf.press(); }
    frame(); seen = !!BAND.now && BAND.now.text === long;
  }
  if (!seen) throw new Error('the line never came up while the ball flew');
  if (!BAND.box) throw new Error('the line that is up has no place to tap');
  if (BAND.box.h > 2 * 20 * 0.95 + 16 + 14 + 0.01) throw new Error(`more than two lines over a flying ball: ${BAND.box.h} px high`);   // two lines of the larger letters, the plate's edge, the room it slides in by
  if (probe.bandLife() > 5) throw new Error(`it would stay ${probe.bandLife()} s`);
  if (probe.dismissLine(1, 1)) throw new Error('a tap far from the line put it away');
  if (!probe.dismissLine(BAND.box.x + 6, BAND.box.y + 20) || BAND.now) throw new Error('a tap on the line did not put it away');
  const said = probe.saidPage().list.find(a => a.line.text === long); if (!said || said.lines.join(' ').replace(/\s+/g, ' ') !== long) throw new Error('the whole line cannot be read again');   // the caddy may have spoken since: it need not be the newest
  st.settings.slowText = true; probe.clearLines(); probe.sayLine('One more word, for a slow reader, that is a little longer than the one before it was.'); const slow = BAND.queue[0].life; st.settings.slowText = false;
  probe.clearLines(); probe.sayLine('One more word, for a slow reader, that is a little longer than the one before it was!'); if (!(slow > BAND.queue[0].life * 1.9)) throw new Error('SLOW READING does not make a line stay longer');
  probe.clearLines(); st.screen = 'menu';
});
check('SLOW READING doubles the time of a line everywhere, and what stood on the card after a hole can be read again as well', () => {
  const { st, Golf, BAND } = probe, stage = Golf.stage;
  try {
    for (const [name, screen, waiting] of [['over a flying ball', 'playing', 0], ['on a page', 'settings', 0], ['on a page where the next line waits', 'settings', 1]]) {
      probe.clearLines(); st.screen = screen; Golf.stage = 'play'; st.settings.slowText = false; const stays = [];
      for (const slow of [false, true]) {
        st.settings.slowText = slow; probe.clearLines(); probe.sayLine('A line of the usual length for this game, neither short nor long, and then a few words more so that it would like to stay.');
        BAND.now = BAND.queue.shift(); if (waiting) probe.sayLine('The next one.'); stays.push(probe.bandLife());
      }
      if (Math.abs(stays[1] - 2 * stays[0]) > 0.001) throw new Error(`${name}: ${stays[0]} s become ${stays[1]} s`);
    }
    const seen = (slow) => {                                                                          // beside the card before a hole: how many of five that come at once are ever up. One that waits too long is dropped
      st.settings.slowText = slow; st.screen = 'playing'; Golf.stage = 'card'; probe.clearLines(); BAND.rest = 0; const up = new Set();
      for (let i = 1; i <= 5; i++) probe.sayLine(`Word ${i} of five that come at once.`, undefined, { life: 5 });
      for (let i = 0; i < 900; i++) { st.time += 0.1; probe.updateBand(0.1); if (BAND.now) up.add(BAND.now.text); } return up.size;
    };
    const usual = seen(false), slowly = seen(true); if (usual < 2 || usual > 4 || slowly !== usual) throw new Error(`of five lines ${usual} are up, and ${slowly} with SLOW READING`);
  } finally { st.settings.slowText = false; Golf.stage = stage; }
  probe.clearLines(); BAND.log.length = 0; const card = probe.catchLines(() => { for (let i = 1; i <= 9; i++) probe.sayLine(`Word ${i} after the hole.`); });
  if (card.length !== 9 || BAND.queue.length || BAND.now) throw new Error('the lines of the card are in the band as well');
  if (probe.saidPage().list.length !== 9) throw new Error(`${probe.saidPage().list.length} of the 9 lines of a card can be read again`);
  for (let i = 1; i <= 200; i++) probe.catchLines(() => probe.sayLine(`Line ${i}.`));
  if (probe.saidPage().list.length !== 80 || probe.saidPage().list[0].line.text !== 'Line 200.') throw new Error('it does not keep the newest 80 lines');
  probe.startNewRun(1); BAND.log.length = 0; st.strikes = st.maxStrikes;                              // a real card, of the hole that ends a run: why it is over stands on top of it
  const { lines, after } = probe.finishHole({ strokes: 5, overPar: 0, pickedUp: false, ace: false }, { who: 'Somebody', strokes: 5, win: 'Won.', lose: 'Lost.' }), again = probe.saidPage().list.map(a => a.line.text);
  if (!/strikes/.test(lines[0].text)) throw new Error(`the card does not say why the run is over: ${lines[0].text}`);
  for (const { text } of lines) if (!again.includes(text)) throw new Error(`it stands on the card and can not be read again: ${text}`);
  const told = () => BAND.log.filter(l => /strikes/.test(l.text)).length; after(); if (told() !== 1) throw new Error(`why the run is over can be read again ${told()} times`);
  probe.startNewRun(1); BAND.log.length = 0; st.strikes = st.maxStrikes; Golf.tee(); if (told() !== 1) throw new Error('a run that ended between two holes does not say why when it is read again');
  probe.startNewRun(1); BAND.log.length = 0; probe.clearLines(); st.screen = 'menu';
});
check('the keyboard alone works every page: TAB reaches each thing that can be pressed and ENTER presses it, but never a button behind a cabinet', () => {
  const { st, UI } = probe; probe.startNewRun(1);
  const second = Object.keys(probe.ARCHETYPE_STATS).find(id => !st.roster.includes(id)), team = () => { st.roster = [st.roster[0], second]; st.bench = []; st.teamStats[second] = { stamina: 100, morale: 75, loyalty: 50 }; };
  for (const s of ['worldmap', 'jobfair', 'bench', 'training', 'arcade', 'watch', 'shop', 'settings', 'said', 'leaderboard', 'credits', 'footnotes']) {
    team(); st.screen = s; UI.mark = null; probe.drawScreen(); const all = UI.stops(), met = new Set();
    if (all.length < UI.list.filter(b => b.w > 0).length) throw new Error(`${s}: two things to press lie exactly on each other`);
    for (let i = 0; i < all.length; i++) { if (!UI.tab(1)) throw new Error(`${s}: TAB finds nothing`); probe.drawScreen(); met.add(UI.stops().indexOf(UI.marked())); }
    if (met.size !== all.length || met.has(-1)) throw new Error(`${s}: TAB reaches ${met.size} of ${all.length}`);
    UI.tab(-1); probe.drawScreen(); if (all.length > 1 && UI.stops().indexOf(UI.marked()) !== all.length - 2) throw new Error(`${s}: SHIFT and TAB does not go back`);
  }
  let moved = false;                                                                                  // the bench had no keys at all: somebody has to be sent to it
  for (let i = 0; i < 12 && !moved; i++) { team(); st.screen = 'bench'; UI.mark = null; probe.drawScreen(); for (let k = 0; k <= i; k++) UI.tab(1); probe.drawScreen(); UI.key('Enter'); moved = st.bench.length === 1; }
  if (!moved) throw new Error('nobody can be sent to the bench with the keyboard');
  probe.drawScreen(); if (UI.stops().some(b => b.who === st.roster[0])) throw new Error('somebody has to swing, and yet the page offers to send the last one away');
  st.screen = 'settings'; UI.mark = null; probe.drawScreen(); const was = st.caddy.name; UI.key('c'); if (st.caddy.name === was) throw new Error('the caddy cannot be changed with the keyboard');
  // In a cabinet SPACE and ENTER are the game's keys. A drill started with TAB and ENTER must not be stopped by them.
  st.screen = 'training'; st.trainingMini = null; UI.mark = null; probe.drawScreen(); UI.tab(1); probe.drawScreen(); UI.key('Enter');
  if (!st.trainingMini) throw new Error('a drill cannot be started with TAB and ENTER');
  probe.drawScreen(); if (UI.marked() || UI.tab(1)) throw new Error('TAB walks about behind a cabinet');
  for (const k of [' ', 'Enter']) { UI.key(k); probe.drawScreen(); if (!st.trainingMini) throw new Error(`${k === ' ' ? 'SPACE' : 'ENTER'} in a drill pressed a button of the page`); }
  UI.key('Escape'); if (st.trainingMini) throw new Error('ESCAPE does not stop a drill');
  st.screen = 'arcade'; st.arcadePhase = 'select'; st.arcadeMini = null; UI.mark = null; probe.drawScreen(); UI.tab(1); UI.tab(1); probe.drawScreen(); UI.key('Enter');
  if (st.arcadePhase !== 'play' || !st.arcadeMini || st.arcadeSelection !== 1) throw new Error(`TAB, TAB, ENTER does not start the second cabinet: ${st.arcadePhase}, ${st.arcadeSelection}`);
  for (const k of [' ', 'Enter']) { UI.key(k); probe.drawScreen(); if (st.arcadePhase !== 'play' || !st.arcadeMini) throw new Error(`${k === ' ' ? 'SPACE' : 'ENTER'} in a cabinet pressed a button of the page`); }
  probe.leaveArcadeGame();
  // The mark and the arrow keys make one choice between them: ENTER starts the cabinet that says PLAY, whichever of the two came last.
  UI.mark = null; st.arcadeSelection = 0; probe.drawScreen(); for (let i = 0; i < 3; i++) UI.tab(1); probe.drawScreen(); if (st.arcadeSelection !== 2) throw new Error(`TAB marks the third cabinet, and PLAY stands on number ${st.arcadeSelection + 1}`);
  UI.key('ArrowRight'); probe.drawScreen(); if (UI.marked() || st.arcadeSelection !== 3) throw new Error(`after an arrow key PLAY stands on number ${st.arcadeSelection + 1}, and ${UI.marked() ? 'TAB\'s mark is still there' : 'the mark is gone'}`);
  UI.key('Enter'); if (st.arcadePhase !== 'play' || st.arcadeSelection !== 3) throw new Error(`TAB, then an arrow key, then ENTER starts number ${st.arcadeSelection + 1} instead of the fourth`);
  probe.leaveArcadeGame();
  // The warm-up before a tee shot: its score can be taken early with a key of its own.
  probe.startNewRun(1); probe.startWarmup(); if (st.screen !== 'pregate' || !st.pregateMini) throw new Error(`no warm-up: ${st.screen}`);
  probe.drawScreen(); UI.key('l'); if (st.screen !== 'playing' || st.pregateMini || !st.golf || !st.golf.warm) throw new Error('L does not lock the warm-up in');
  UI.mark = null; st.screen = 'menu';
});
check('a second ENTER never hires, benches or lets go the next one who moved up to that place, and TAB goes on from there', () => {
  const { st, UI } = probe, ids = Object.keys(probe.ARCHETYPE_STATS), people = () => JSON.stringify([st.money, st.roster, st.bench, (st.jobOffers || []).map(o => o.id)]);
  const open = (page, team) => { probe.startNewRun(1); st.money = 1e6; st.roster = ids.slice(0, team); st.bench = ids.slice(4, 7); for (const id of [...st.roster, ...st.bench]) st.teamStats[id] = { stamina: 100, morale: 75, loyalty: 50 }; st.screen = page; UI.mark = null; probe.drawScreen(); };
  // about: a HIRE for everybody who has no job yet, nine at most; on the bench TO THE BENCH, SWING FIRST (not for the first), ACTIVATE (with three on the team there is room) and LET GO. own: OTHERS and BACK, BACK.
  for (const [page, team, about, own] of [['jobfair', 4, Math.min(9, ids.length - 7), 2], ['bench', 4, 4 + 3 + 3, 1], ['bench', 3, 3 + 2 + 3 + 3, 1]]) {
    open(page, team); const n = UI.stops().length, said = UI.stops().filter(b => b.who).length;
    if (said !== about || n - said !== own) throw new Error(`${page}, ${team} on the team: ${said} buttons say about whom they are and ${n - said} do not; it should be ${about} and ${own}`);
    for (let i = 0; i < n; i++) {
      open(page, team); for (let k = 0; k <= i; k++) UI.tab(1);
      if (!UI.marked().who) continue;
      const before = people(); UI.key('Enter'); const once = people(); if (once === before) throw new Error(`${page}, stop ${i}: ENTER does nothing`);
      probe.drawScreen(); UI.key('Enter'); if (people() !== once) throw new Error(`${page}, stop ${i}: the second ENTER pressed for somebody else`);
      const at = () => UI.stops().indexOf(UI.marked()), next = Math.min(i, UI.stops().length - 1), kept = UI.mark;
      UI.tab(1); if (at() !== next) throw new Error(`${page}, stop ${i}: TAB goes on at ${at()}, not at ${next}`);
      UI.mark = kept; UI.tab(-1); if (at() !== (next || UI.stops().length) - 1) throw new Error(`${page}, stop ${i}: SHIFT and TAB goes on at ${at()}`);
    }
  }
  UI.mark = null; st.screen = 'menu';
});
check('with CALM MOTION a holed ball throws half the paper and at most two rockets, never less than 0.8 s apart', () => {
  const { Golf } = probe, kinds = [{ overPar: 1 }, { overPar: 0 }, { overPar: -1 }, { overPar: -2 }, { overPar: -3, ace: true }];
  for (const o of kinds) {
    const loud = Golf.party(o, false), calm = Golf.party(o, true), name = `${o.ace ? 'an ace' : o.overPar + ' to par'}`;
    if (calm.paper !== loud.paper >> 1 || calm.rockets > 2 || calm.rockets > loud.rockets || calm.gap < 0.8 || calm.sparks * 2 > loud.sparks) throw new Error(`${name}: calm ${JSON.stringify(calm)}, otherwise ${JSON.stringify(loud)}`);
    if (1 / loud.gap >= 3) throw new Error(`${name}: ${(1 / loud.gap).toFixed(1)} rockets a second`);
  }
  if (Golf.party({ overPar: 1 }, false).paper || Golf.party({ overPar: 1 }, false).rockets) throw new Error('a bogey is celebrated');
  if (Golf.party({ overPar: -3, ace: true }, false).rockets !== 9) throw new Error('an ace no longer gets its nine rockets');
});
check('the outline of the button to press next breathes, and holds still with CALM MOTION', () => {
  const { st, UI } = probe, was = [st.settings.calm, st.time], glows = (calm) => { st.settings.calm = calm; return [0, 0.3, 0.6, 0.9].map(t => { st.time = t; return UI.glow().toFixed(3); }); };
  const loud = glows(false), calm = glows(true); [st.settings.calm, st.time] = was;
  if (new Set(loud).size !== 4 || new Set(calm).size !== 1 || !(calm[0] > 0.3)) throw new Error(`otherwise ${loud.join()}, calm ${calm.join()}`);
});
check('every quarterly review has its own id, so "not the one from last time" leaves all the others', () => {
  const ids = probe.QUARTERLY_TEMPLATES.map(t => t.id), twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (twice.length) throw new Error(`used twice: ${twice.join(', ')}`);
});
check('a screen that does not exist is never entered: the way leads to the menu', () => {
  const { st } = probe; for (const from of ['settings', 'playing']) for (const name of ['camp', 'toString', '']) {
    st.returnTo = null; st.screen = from; st.transition = 0; st.transitionTarget = null; probe.menuAction(name); for (let i = 0; i < 40; i++) probe.updateAll(1 / 60); probe.drawScreen();
    if (st.screen !== 'menu') throw new Error(`"${name}" from ${from} leads to "${st.screen}"`);
  }
  st.screen = 'menu'; st.transition = 0;
});
check('no two letters are drawn as one: "fi", "fl" and "ff" are kept apart, and nothing else is touched', () => {
  const mark = '\u200C', { apart } = probe;
  for (const [text, want] of [['findings', `f${mark}indings`], ['office waffle fly', `of${mark}f${mark}ice waf${mark}f${mark}le f${mark}ly`], ['profit: $5,000', `prof${mark}it: $5,000`], ['FINAL FLIGHT', 'FINAL FLIGHT'], ['for of fun', 'for of fun'], ['', '']]) if (apart(text) !== want) throw new Error(`"${text}" becomes ${JSON.stringify(apart(text))}`);
  if (apart(42) !== 42 || apart(undefined) !== undefined) throw new Error('something that is not a text is changed');
  if (apart('findings') !== apart('findings')) throw new Error('the same text gives two answers');
  const lines = probe.wrapLines('the final office files a filing of findings for the first flight', 20); if (lines.some(l => l.includes(mark))) throw new Error('the mark is in the text that is counted and wrapped, not only in what is drawn');
});
check('the crashed drone never blinks more than three times in a second, and not at all with CALM MOTION', () => {
  const onsets = (calm) => { const at = []; let was = false; for (let t = 1.2; t > -0.01; t -= 1 / 240) { const now = probe.droneFaint(Math.max(0, t), calm); if (now && !was) at.push(1.2 - t); was = now; } return at; };
  const quick = onsets(false), most = Math.max(...quick.map(t => quick.filter(u => u >= t && u < t + 1).length));
  if (!quick.length) throw new Error('the crashed drone shows nothing at all');
  if (most > 3) throw new Error(`the crashed drone goes pale ${most} times within one second`);
  if (onsets(true).length !== 1) throw new Error(`with CALM MOTION the drone goes pale ${onsets(true).length} times instead of once`);
  if (probe.droneFaint(0, true) || probe.droneFaint(0, false)) throw new Error('a drone that has recovered is still pale');
});
/** The whole game once more, on a storage of its own. → what `ask` gives there */
const startOn = (data, ask) => {
  const box = { ...sandbox, requestAnimationFrame: noop, localStorage: { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: k => { delete data[k]; } } };
  box.window = box.globalThis = box; vm.createContext(box);
  for (const f of files) vm.runInContext(readFileSync(join(here, f), 'utf8'), box, { filename: f });
  return vm.runInContext(ask, box);
};
check('what the old game has saved is taken over once and stays as it was, so a step back to that game finds it again', () => {
  const run = JSON.stringify({ version: 4, money: 4321, currentWorld: 2, worldsUnlocked: [1, 2], roster: ['fayetteville_fran'] }), old = { skydisorder_v5_run: run, skydisorder_v4_meta: JSON.stringify({ unlockedWorlds: [1, 2], wealth: 99, leaderboard: [{ score: 7 }] }) }, data = { ...old };
  const first = startOn(data, '({ got: [st.money, st.wealth, st.worldsUnlocked.length, st.leaderboard.length].join(), play: () => { st.money = 5; saveRun(); saveMeta(); } })');
  if (first.got !== '4321,99,2,1') throw new Error(`money, wealth, worlds and records arrive as ${first.got}`); first.play();
  const second = startOn(data, '({ money: st.money, end: () => { st.runActive = false; clearRun(); saveMeta(); } })'); if (second.money !== 5) throw new Error(`the second start has ${second.money} and not its own run`); second.end();
  if (startOn(data, 'st.runActive')) throw new Error('the old run comes back when the new one has ended');
  if (Object.keys(old).some(key => data[key] !== old[key])) throw new Error('the old game no longer finds its save as it was');
  if (startOn({ skydisorder_v4_run: run }, 'st.money') !== 4321) throw new Error('a run under the oldest name is not found');
  const none = {}; startOn(none, '0'); if (Object.keys(none).length) throw new Error(`something is written before anybody has played: ${Object.keys(none)}`);
});
check('a browser that will not save is survived, and says so: once in a line, and on the pages for as long as it lasts', () => {
  const { st, UNSAVED, BAND } = probe, real = sandbox.localStorage.setItem; probe.startNewRun(1); probe.clearLines(); BAND.log.length = 0;
  try {
    sandbox.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    probe.saveRun(); probe.saveMeta(); probe.saveRun();
    if (UNSAVED.size !== 2) throw new Error(`${UNSAVED.size} of 2 lost saves are known`);
    const told = BAND.log.filter(l => /Could not save/.test(l.text)).length; if (told !== 1) throw new Error(`told ${told} times`);
    for (const s of ['settings', 'paused']) { st.screen = s; probe.drawScreen(); }
  } finally { sandbox.localStorage.setItem = real; }
  probe.saveRun(); probe.saveMeta(); if (UNSAVED.size) throw new Error('a save that works again is still reported as lost');
  probe.clearLines(); st.screen = 'menu';
});
check('a page out of sight is silent, wakes again, and a late timer does not play every missed note at once', () => {
  const { AC, MUSIC, st } = probe; st.settings.music = true; vm.runInContext('soundOn = false', context); AC.state = 'suspended';     // a page nobody has pressed anything on yet
  if (probe.hushAudio(true) !== '' || probe.hushAudio(false) !== '' || AC.state !== 'suspended') throw new Error('coming back woke a sound that was never on');
  probe.ensureAudio(); if (AC.state !== 'running') throw new Error('the first press does not wake the sound');
  if (probe.hushAudio(true) !== 'hushed' || AC.state !== 'suspended') throw new Error('the sound goes on behind another tab');
  if (probe.hushAudio(false) !== 'woken' || AC.state !== 'running') throw new Error('the sound does not come back');
  probe.hushAudio(true); let asleep = 0; const { suspend } = AC; AC.resume = () => Promise.resolve();   // now a browser that takes its time: back, and gone again before the sound has woken
  try {
    AC.suspend = function () { asleep++; return suspend.call(this); }; probe.hushAudio(false);
    if (AC.state !== 'suspended' || probe.hushAudio(true) !== 'hushed' || asleep !== 1) throw new Error('a page that is gone again before its sound has woken plays on');
  } finally { delete AC.resume; delete AC.suspend; }
  probe.hushAudio(false);
  AC.state = 'running'; AC.currentTime = 100; MUSIC.nextTime = 70; const before = AC.made; probe.musicTick();
  if (AC.made - before > 12) throw new Error(`${AC.made - before} notes at once after a late timer`);
  if (MUSIC.nextTime < AC.currentTime) throw new Error('the tune is still behind');
  AC.currentTime = 0; MUSIC.nextTime = 0;
});
check('music scheduler runs without throwing (on and muted)', () => {
  probe.startMusic();
  probe.st.settings.music = true;
  probe.musicTick();
  probe.st.settings.music = false;
  probe.musicTick();
  probe.st.settings.music = true;
});
check('GP-8 variant instances build from arcade ids', () => {
  for (const v of ['tax_shelter_tetris', 'stealth_mode', 'pivot_roulette']) {
    const inst = probe.createMinigameInstance(v);
    if (inst.variant !== v) throw new Error(`variant not preserved for ${v}`);
  }
});
check('frozen faction keys intact (11)', () => {
  const keys = Object.keys(probe.st.ledger);
  if (keys.length !== 11) throw new Error(`got ${keys.length}`);
});
check('nothing a player reads names a real company, product, place, film or person', () => {
  // Whole words with their capitals, so that ids such as tax_shelter_tetris and buildTetris are not taken for text.
  // The Ozark of the title is the owner's own name for the setting and is not on the list.
  const names = ['Walmart', 'Wal-Mart', "Sam's Club", 'Tyson', 'J\\.? ?B\\.? Hunt', 'Bentonville', 'Fayetteville', 'Springdale', 'Arkansas', 'Austin', 'Texas', 'California', 'Silicon Valley', 'Sand Hill', 'San Francisco',
    'IKEA', 'Discord', 'Slack', 'Twitter', 'Facebook', 'Instagram', 'TikTok', 'LinkedIn', 'Google', 'Amazon', 'Microsoft', 'OpenAI', 'ChatGPT', 'Tesla', 'Uber', 'Airbnb', 'Netflix', 'Nintendo', 'Tetris', 'Hunger Games',
    'Elon', 'Musk', 'Bezos', 'Zuckerberg', 'Walton', 'AcreTrader', 'Breakground', 'McKinsey', 'WeWork', 'Theranos', 'YouTube', 'Reddit', 'Venmo', 'PayPal', 'Costco', 'Starbucks'];
  const real = new RegExp(`\\b(${names.join('|')})\\b|\\bthe discord\\b|\\bmedium post\\b`, 'g'), found = [];
  for (const file of ['index.html', ...files]) {
    const code = readFileSync(join(here, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');   // what stands in a comment is not read by players
    code.split('\n').forEach((line, i) => { for (const m of line.matchAll(real)) found.push(`${file}:${i + 1} ${m[0]}`); });
  }
  if (files.length < 50) throw new Error(`only ${files.length} scripts were read: the search is broken`);
  if (found.length) throw new Error(found.slice(0, 8).join(', '));
});

// ── the settings for accessibility: the whole game once more, under a canvas that writes down what it paints (tests/stage.mjs) ──
const stage = openPages(), must = (ok, what) => { if (!ok) throw new Error(what); }, none = (list, what) => must(!list.length, `${list.length} ${what}: ${list.slice(0, 4).join('; ')}`); let seen = null, heard = null; const pages = () => (seen ||= inspect(stage)), lines = () => (heard ||= recite(stage));
check('SETTINGS: every row is saved for the next start and the next run; an older save still loads, and what is damaged in one gets its usual value', () => {
  const box = {}, first = openStage({ store: box }), now = (at) => at.run('({ ...st.settings })'), usual = now(first), rows = first.run('TOGGLES.map(([key]) => key)'), KEY = first.run('META_KEY'); must(Object.keys(usual).every(key => rows.includes(key)) && rows.length === 10, `there are rows for ${rows}`);
  first.run("st.screen = 'settings'; for (const key of '1234567890') { drawScreen(); UI.key(key); }"); const chosen = now(first), same = (at, when) => { const got = now(at); for (const key of rows) must(got[key] === chosen[key], `"${key}" is ${got[key]} ${when}, and ${chosen[key]} was chosen`); }; for (const key of rows) must(chosen[key] !== usual[key], `the row of "${key}" changes nothing`);
  const next = openStage({ store: box }); same(next, 'after a new start'); next.run('startNewRun(1)'); same(next, 'in the next run');
  const old = { music: false, sfx: false, steady: true, calm: true, slowText: true }, taken = openStage({ store: { [KEY]: JSON.stringify({ wealth: 99, settings: old }) } }), got = now(taken); must(taken.run('st.wealth') === 99, 'an older save does not load'); for (const key of rows) must(got[key] === (key in old ? old[key] : usual[key]), `out of an older save "${key}" comes as ${got[key]}`);
  const mend = (saved) => first.run(`soundSettings(${JSON.stringify(saved)})`), hurt = mend({ large: 'yes', contrast: 1, hold: null, level: 'impossible', skipGames: {}, sfx: false, later: 'kept' }); must(!hurt.sfx && hurt.later === 'kept', 'what is sound in a damaged save is lost'); for (const key of ['large', 'contrast', 'hold', 'level', 'skipGames']) must(hurt[key] === usual[key], `a damaged "${key}" is taken as ${hurt[key]}`); for (const saved of [null, 'x', [1]]) must(JSON.stringify(mend(saved)) === JSON.stringify(usual), `settings that are ${JSON.stringify(saved)} are not put right`);
  const asked = (prefers, store = {}) => now(openStage({ prefers, store })); must(asked('prefers-contrast: more').contrast && asked('prefers-reduced-motion').calm, 'the first start does not do what the system has been told already'); must(!asked('prefers-contrast: more', { [KEY]: JSON.stringify({ settings: usual }) }).contrast, 'the system overrules what was chosen here');
});
check('the eyes these pages are looked at with see what is wrong with a page', () => {
  const on = (code) => stage.draw(`X.fillStyle = '#000'; X.fillRect(0, 0, W, H); ${code}`); stage.run('st.settings.contrast = false');
  for (const [what, code] of [['over the edge', "small('Too long for the page', 640, 100, 40)"], ['lie on each other', "small('One', 100, 100, 20); small('Another', 110, 106, 20)"], ['covered in part', "small('Under a box', 100, 100, 20); rect(130, 80, 200, 40, '#123')"], ['wider than its box', "rect(100, 100, 60, 30, '#123'); small('Wider than its box', 130, 115, 20, '#fff', 'center')"], ['shortened', "smallWrap('More words than two lines have room for', 100, 100, 20, 80, '#fff', 'left', 2)"],
    ['lies under a box', "small('Under a box', 140, 100, 20); rect(130, 80, 200, 40, '#123')"], ['touches the box beside it', "rect(90, 80, 60, 40, '#123'); rect(148, 80, 60, 40, '#345'); small('Beside', 100, 100, 20)"], ['stands on the edge of its box', "rect(100, 80, 200, 40, '#123'); small('Too low', 110, 116, 20)"]]) must(faults(on(code)).some(w => w.includes(what)), `it is not seen when texts are ${what}`);
  must(faint(on("small('Dark grey on black', 100, 100, 20, '#666')"), 7).length === 1, 'a faint text is not seen'); const rim = (color) => faint(on(`X.fillStyle = '#fff'; X.fillRect(0, 0, W, H); X.font = '20px VT323'; X.strokeStyle = '${color}'; X.strokeText('White on white', 100, 100); X.fillText('White on white', 100, 100)`), 7).length; must(rim('#fff') === 1 && rim('rgba(0,0,0,.3)') === 1 && !rim('#000'), 'a white text on white is let off for a rim that is no help, or not for one that is'); must(faint(on("small('Dark blue on black', 100, 100, 20, '#1a1a2e')"), 3, true).length === 1, 'a text that is too faint in the usual colours is not seen'); const fine = on("small('All is well', 100, 100, 20)"); must(!faults(fine).length && !faint(fine, 7).length, 'a sound page is found faulty'); const bar = "rect(0, 0, W, 44, '#123'); ", ball = "small('A ball', 300, 500, 15); ", meter = "rect(150, 480, 450, 62, '#123')"; must(!faults(on(ball + bar + meter)).length, 'a name in the landscape may not be behind the meter'); must(faults(on(bar + ball + meter)).length === 1, 'a number under the meter is not seen');
  const sky = (glass, color) => faint(on(`drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,${glass})'); small('Under the clouds', 100, 100, 20, ${color})`), 3, true).length; must(sky(0.46, 'COL.mute') === 1 && sky(0.46, '"#808080"') === 1, 'a text is let off on a picture that could be as light as the text'); must(!sky(0.84, 'COL.mute'), 'a text on dark glass is found faulty for the picture behind it');
  const note = [{ id: 7, text: 'The crows have counted thy practice swings.' }], left = (written) => unfinished(written, note).length; must(left('LEDGER The crows have counted BACK') === 1, 'a sentence that breaks off without a sign is not seen'); must(!left('LEDGER The crows have counted thy practice swings. BACK') && !left('The crows say nothing'), 'a sentence that is whole, or not there at all, is taken for one that breaks off');
  openPage(stage, 'shop, to keep'); stage.run("BAND.rest = 0; sayLine('Something is said.'); updateBand(0.5); updateBand(0.5); drawScreen()"); const under = () => stage.run(`(${hidden})()`).length; must(!under(), 'a button is taken for one that lies under a message'); stage.run('UI.list.push({ x: 300, y: 20, w: 100, h: 30 })'); must(under() === 1, 'a button under a message is not seen'); stage.run('clearLines()');
});
check('at the usual size and in the usual colours: on every page, also while a message is up, and for everything a page shows only one of at a time, no text is cut off, covered, wider than its box, on another one, or fainter than 3 to 1, and no button lies under the message', () => { const { usual, under } = pages(); none([...usual, ...lines().usual], 'faults'); must(under > 40, `only ${under} pages were looked at with a message up`); });
check('LARGE TEXT: on every page, from its beginning to its end, the smallest letters are half as large again, and no text is cut off, covered, wider than its box, on another one, or fainter than 3 to 1 in the usual colours', () => { const { laid, small, texts } = pages(); none(laid, 'faults'); none(small, 'pages with letters that are too small'); must(texts > 10000, `only ${texts} texts were looked at`); });
check('LARGE TEXT: that goes for everything a page shows only one of at a time as well: every line, letter, pitch, joke, name and clock of the lists', () => { const { wrong, told } = lines(); none(wrong, 'faults'); must(told > 1300, `only ${told} things out of the lists were looked at`); });
check('without the font of the game, and without a single picture, every word stands where it stands otherwise and needs no more room, on every page and at both sizes; and when the font comes late, it is drawn at its full size', () => {
  const { moved, texts } = bare(); none(moved, 'words out of their place'); must(texts > 8000, `only ${texts} words were looked at`);
  const late = openStage({ letter: 0.6 }), size = () => late.run('readFit'); must(size() < 0.7, `a font with wide letters is drawn at ${size()} of its size`); late.arrive(); must(size() === 1, `the font has come late, and is drawn at ${size()} of its size`);
});
check('LARGE TEXT: TAB and the arrows bring every button into sight, and a click on it is meant for it; wheel, keys and a finger scroll, a finger that scrolls presses nothing, nothing is lit before a mouse has moved, and the note in the ledger tells of the row under it', () => {
  const fresh = openStage(); fresh.run('st.settings.large = true; drawScreen()'); must(fresh.run('UI.list.length') > 5 && !fresh.run('UI.list.some(b => UI.over(b.x, b.y, b.w, b.h))'), 'a button of the menu is lit as if a mouse lay on it');
  none(pages().lost, 'faults'); const at = () => stage.run('drawScreen(); FLOW.at'), key = (k) => stage.fire('document', 'keydown', { key: k }), finger = (type, by = 0) => stage.fire('canvas', type, { changedTouches: [{ identifier: 1, clientX: card.x, clientY: card.y - by }] }); openPage(stage, 'arcade'); stage.run("st.settings.large = true; drawScreen()"); must(at() === 0, 'the page does not begin at its top');
  stage.fire('canvas', 'wheel', { deltaY: 100 }); must(at() === 100, `the wheel scrolls to ${at()}`); key('End'); const most = at(); must(most > 200, `END goes to ${most}`); key('Home'); must(at() === 0, 'HOME does not go to the top'); key('PageDown'); must(at() > 200, 'PAGE DOWN does not scroll'); key('Home'); at(); const card = stage.run("(({ x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2, end: y + h }))(UI.list.find(b => b.who === 'flappy'))");
  finger('touchstart'); finger('touchmove', 150); finger('touchend', 150); must(at() === 150, `a finger that moves by 150 scrolls to ${at()}`); must(stage.run('st.arcadePhase') === 'select', 'a finger that scrolls starts a game'); key('Home'); at(); finger('touchstart'); finger('touchend'); must(stage.run('st.arcadePhase') === 'play', 'a finger that only taps starts nothing');
  openPage(stage, 'arcade'); stage.run("st.settings.large = true; drawScreen()"); at(); card.y = card.end - 2; finger('touchstart'); finger('touchmove', 12); must(at() === 0, 'a finger that is only unsteady scrolls'); finger('touchend', 12); must(stage.run('st.arcadeMini && st.arcadeMini.id') === 'flappy', 'an unsteady tap on the edge of a card does not start its game');
  openPage(stage, 'golf, the ledger'); stage.run("st.settings.large = true; drawScreen()"); const told = () => (stage.run('drawScreen()'), stage.draw('drawScreen()').filter(e => e.kind === 'text').map(e => e.text).join(' ')), [name, row] = stage.run("[Object.values(FACTIONS)[2].name, UI.list.filter(b => b.at && !b.at.fixed)[2]]");
  must(!told().includes(`${name}:`), 'the ledger tells of a row nobody points at'); stage.fire('canvas', 'mousemove', { clientX: row.x + row.w / 2, clientY: row.y + row.h / 2 }); must(told().includes(`${name}:`), `the mouse is on "${name}", and the note tells of somebody else`);
  openPage(stage, 'golf, ready'); stage.run('st.settings.large = true; drawScreen()'); key('c'); key('l'); at(); key('PageDown'); must(stage.run('st.ledgerOverlayOpen') && at() > 200 && at() > 200, 'C and L within one picture, and the ledger goes back to its top by itself');
  openPage(stage, 'jobfair'); stage.run('st.settings.large = true; drawScreen()'); key('End'); const end = at(), team = stage.run('st.roster.length'); key('1'); must(stage.run('st.roster.length') === team + 1, 'nobody is hired'); must(at() < end && stage.run('FLOW.at <= FLOW.most'), 'one picture shows a page beyond its end when it has just become shorter');
});
check('HIGH CONTRAST: on every page, in a whole game in every cabinet, and at both sizes every text stands out at least 7 to 1 from what lies under it', () => { const { weak, read } = watch(stage); none([...pages().faint, ...lines().weak, ...weak], 'texts that are too faint'); must(read.has('twentyforty: 64') && read.size > 300, `only ${read.size} texts were read in the games`); });
check('the pad for the shape of a shot: keys and taps do the same at both sizes; it keeps still while the meter runs, and it is not there on the first hole, on the green or while the ball flies', () => {
  const words = () => stage.draw('drawScreen()').filter(e => e.kind === 'text').map(e => e.text), shape = () => stage.run('GolfRound.called(Golf.round.shape)'), key = (k) => { stage.fire('document', 'keydown', { key: k }); stage.fire('document', 'keyup', { key: k }); }, go = (n) => { while (n-- > 0) { stage.pass(1 / 60); stage.run('Golf.update(1 / 60)'); } };
  const cells = () => { stage.run('drawScreen()'); return JSON.parse(stage.run('JSON.stringify(UI.list.filter(b => b.w > 20 && b.x >= 8 && b.x + b.w < 192 && b.y >= 230 && b.y + b.h < 384).map(b => [b.x + b.w / 2, b.y + b.h / 2]))')); }, tap = ([x, y]) => { stage.fire('canvas', 'mousedown', { clientX: x, clientY: y }); stage.fire('window', 'mouseup', { clientX: x, clientY: y }); };
  const aim = () => stage.run('Golf.round.aim'), is = (name, when) => { must(shape() === name, `${when}: ${shape()}, not ${name}`); must(words().includes(name), `${when}: the pad does not say ${name}`); };
  for (const large of [false, true]) {
    openPage(stage, 'golf, ready'); stage.run(`Object.assign(st.settings, { large: ${large} }); Golf.tee()`); go(2); is('STRAIGHT', 'at the ball');
    key('q'); is('DRAW', 'after Q'); key('Q'); is('DRAW', 'after Q again'); key('r'); is('HIGH DRAW', 'after R'); { const far = stage.run('Golf.yards(GolfFlight.fullDistance(Golf.round.club, 12, 1, -GolfRound.BEND))'); must(words().includes(far), `the plate does not say that a high draw goes ${far}`);
      const rough = stage.run("(() => { const r = Golf.round; r.was = r.ball.lie; r.ball.lie = 'rough'; return Golf.yards(GolfFlight.hit({ hole: { ...GolfFlight.FLAT, surfaceAt: (x, y) => (x || y ? 'fairway' : 'rough') }, from: { x: 0, y: 0 }, aim: 0, club: r.club, power: 1, curve: -GolfRound.BEND, loft: 1, boost: r.mods.far, wind: { x: 0, y: 0 } }).run(1 / 120).travelled); })()"); must(rough !== far && words().includes(rough), `the plate does not say that a high draw goes ${rough} from the rough`); stage.run('Golf.round.ball.lie = Golf.round.was; delete Golf.round.was'); } key('e'); key('e'); is('HIGH FADE', 'after E twice'); key('f'); key('f'); is('LOW FADE', 'after F twice'); stage.run('Golf.form(0, 0)');
    const all = cells(); must(all.length === (large ? 4 : 9), `${all.length} things to tap`); const was = aim(); if (large) { tap(all[0]); is('DRAW', 'the first arrow'); tap(all[2]); is('HIGH DRAW', 'the third arrow'); must(cells().length === 2, 'arrows that have nowhere to go can be pressed'); tap(all[0]); is('HIGH DRAW', 'an arrow that has nowhere to go'); } else { tap(all[2]); is('HIGH FADE', 'the corner at the top right'); tap(all[3]); is('DRAW', 'the left'); tap(all[4]); is('STRAIGHT', 'the middle'); tap(all[7]); is('LOW', 'the lower edge'); tap([69, 226]); is('LOW', 'a tap on the name'); } must(aim() === was, 'a tap on the pad turns the shot'); tap([420, 250]); must(aim() !== was, 'a tap on the course does not aim');
    stage.run(`Golf.round.aim = ${was}; Golf.form(1, 1)`); key(' '); go(3); must(stage.run('Golf.round.phase') === 'power', 'the swing does not start'); key('q'); is('HIGH FADE', 'Q while the meter runs'); stage.run('Golf.round.wind = { x: 0, y: 0 }; Golf.round.swing(Golf.round.plan.power, 0)'); go(30); must(!words().includes('HIGH FADE'), 'the pad is there while the ball flies'); must(words().some(w => /^\d+ YD/.test(w)), 'nothing says how far the ball is');
    let said = ''; for (let i = 0; i < 2500 && stage.run('Golf.round.phase') !== 'ready'; i++) { go(1); said ||= stage.run('Golf.toast && Golf.toast.text.includes("CALLED") ? Golf.toast.text : ""'); } must(said === 'A HIGH FADE, AS CALLED', `when it has come down: "${said}"`); must(shape() === 'STRAIGHT', `the next ball is to be a ${shape()}`);
    stage.run('Golf.round.ball = { x: Golf.hole.pin.x, y: Golf.hole.pin.y - 4, lie: "green" }; Golf.round.address()'); go(2); must(stage.run('Golf.round.putting') && !cells().length && !words().includes('STRAIGHT'), 'the pad is there on the green'); key('q'); must(shape() === 'STRAIGHT', 'a putt can be bent');
    openPage(stage, 'golf, the first hint'); stage.run(`Object.assign(st.settings, { large: ${large} })`); go(2); must(!cells().length && !words().includes('STRAIGHT'), 'the pad is there on the first hole of all'); key('q'); key('r'); go(1); must(shape() === 'STRAIGHT' && !cells().length, 'a shape can be asked for on the first hole of all');
  }
});
check('HOLD TO SWING: a key, the mouse or a finger that goes down starts the swing, and the ball is hit when it is let go; too short a touch, or one that is taken away, costs nothing', () => {
  const golf = () => stage.run("({ phase: Golf.round.phase, pos: Golf.round.pos, mark: Golf.round.plan.power, strokes: Golf.round.strokes, power: Golf.round.fly ? Golf.round.fly.power : 0, fast: !!Golf.round.fly && Golf.round.fly.fast, said: Golf.toast ? Golf.toast.text : '' })"), is = (phase, strokes, when) => { const s = golf(); must(s.phase === phase && s.strokes === strokes, `${when}: "${s.phase}" after ${s.strokes} strokes, not "${phase}" after ${strokes}`); return s; };
  const tick = () => { stage.pass(1 / 60); stage.run('Golf.update(1 / 60)'); }, go = (n) => { while (n-- > 0) tick(); stage.run('drawScreen()'); }, upTo = (share) => { for (let s = golf(); s.phase === 'power' && s.pos < Math.min(1, s.mark) * share; s = golf()) tick(); go(0); }, key = (type, k = ' ', repeat = false) => stage.fire('document', type, { key: k, repeat }), spot = ([x, y]) => ({ clientX: x, clientY: y }), finger = (type, id, at) => stage.fire('canvas', type, { changedTouches: [{ identifier: id, ...spot(at) }] });
  const ready = (large, set = { hold: true }) => { openPage(stage, 'golf, ready'); stage.run(`Object.assign(st.settings, ${JSON.stringify({ large, ...set })}); Golf.tee(); Golf.toast = null`); go(2); }, button = (says) => { const at = stage.draw('drawScreen()').filter(e => e.text === says).map(e => [e.x + e.w / 2, e.y + e.h / 2]).find(([x, y]) => stage.run(`!!UI.hit(${x}, ${y})`)); must(at, `no button says ${says}`); return at; }, aside = [300, 200], far = () => stage.draw('drawScreen()').some(e => e.kind === 'outline' && /^\d+ YD$/.test(e.text));
  for (const large of [false, true]) {
    ready(large); key('keydown'); is('power', 0, 'SPACE goes down'); button('LET GO'); for (let i = 0; i < 6; i++) { go(2); key('keydown', ' ', true); } key('keydown', 'Enter'); key('keyup', 'Enter'); is('power', 0, 'SPACE stays down and ENTER is pressed'); upTo(1); key('keyup'); const s = is('flight', 1, 'SPACE comes up'); must(Math.abs(s.power - s.mark) < 0.04, `let go at the mark ${s.mark.toFixed(2)} the ball is hit with ${s.power.toFixed(2)}`);
    ready(large); stage.fire('canvas', 'mousedown', spot(button('HOLD'))); is('power', 0, 'the mouse goes down on the button'); upTo(0.8); stage.fire('window', 'mouseup', { ...spot(aside), button: 2 }); is('power', 0, 'another mouse button comes up'); stage.fire('window', 'mouseup', spot(aside)); stage.fire('canvas', 'click', spot(aside)); must(!is('flight', 1, 'the mouse comes up somewhere else').fast, 'the click after the swing hurries the ball on');
    ready(large); const at = button('HOLD'); finger('touchstart', 5, at); upTo(0.5); finger('touchstart', 6, aside); finger('touchend', 6, aside); is('power', 0, 'a second finger comes and goes'); finger('touchstart', 6, aside); finger('touchcancel', 6, aside); is('power', 0, 'a second finger is taken away by the system'); upTo(1); finger('touchend', 5, at); is('flight', 1, 'the first finger is lifted');
    ready(large); finger('touchstart', 5, at); upTo(0.8); finger('touchcancel', 5, at); is('ready', 0, 'the finger is taken away by the system'); key('keydown'); upTo(0.8); stage.fire('window', 'blur'); is('ready', 0, 'the window loses the keyboard'); key('keyup'); key('keydown'); go(6); must(golf().pos > 0.05, 'the meter does not run'); key('keyup'); must(is('ready', 0, 'SPACE is only touched').said === 'HOLD IT LONGER', 'nobody says why the ball was not hit'); must(!far(), 'the distance to the ring stands under that word'); go(100); must(!golf().said && far(), 'the distance does not come back');
    key('keydown'); go(200); for (let i = 0; i < 9; i++) { key('keydown', ' ', true); go(1); } is('ready', 0, 'SPACE is never let go'); key('keyup'); is('ready', 0, 'SPACE is let go long after the swing has run back');
  }
  ready(true); const under = button('HOLD'); stage.run("Golf.panel = 'firm'"); go(1); finger('touchstart', 5, under); key('keydown', 'c'); go(1); must(!stage.run('Golf.panel'), 'C does not close the page of the firm'); finger('touchend', 5, under); is('ready', 0, 'a finger is lifted from a page that is gone');
  ready(false, { steady: true }); key('keydown'); key('keyup'); upTo(1); is('power', 0, 'with STEADY SWING alone SPACE is pressed once'); key('keydown'); is('flight', 1, 'with STEADY SWING alone SPACE is pressed twice');
  ready(false, {}); key('keydown'); key('keyup'); upTo(1); key('keydown'); key('keyup'); is('timing', 0, 'without either SPACE is pressed twice'); key('keydown'); is('flight', 1, 'without either SPACE is pressed three times');
  const named = () => { stage.run("Golf.rival.spots = Golf.rival.spots.map(s => ({ ...s, lie: 'rough', to: Golf.view.ground(380, 300) }))"); const name = stage.run('Golf.rival.short'); return stage.draw('drawScreen()').some(e => e.kind === 'outline' && e.text === name); };      // with the rival's ball in the middle of the picture: does its name stand over it?
  for (const large of [false, true]) {
    ready(large, {}); stage.run('st.golf.review = true; Golf.press(); Golf.round.swing(1, 0)'); for (let i = 0; i < 2000 && golf().phase !== 'ready'; i++) tick(); must(is('ready', 1, 'after a shot').said && !far(), 'after a shot the distance to the ring stands among the words'); must(!named(), "after a shot the name over the rival's ball stands among the words"); go(100); must(!golf().said && far(), 'after a shot the distance does not come back'); must(named(), "after a shot the name over the rival's ball does not come back");
    stage.run('Golf.press(); Golf.round.swing(1, 0)'); go(10); must(!named(), "after a swing the name over the rival's ball stands among the words"); go(100); is('flight', 2, 'after a swing'); must(named(), "after a swing the name over the rival's ball does not come back");
  }
  ready(false, { hold: true, skipGames: true }); let presses = 0; for (let i = 0; i < 9000 && presses < 20 && stage.run('Golf.stage') === 'play'; i++) { if (golf().phase === 'ready') { key('keydown'); presses++; upTo(1); key('keyup'); } tick(); } must(stage.run('Golf.stage') === 'result' && presses <= golf().strokes, `after ${presses} presses the hole stands at "${stage.run('Golf.stage')}" and ${golf().strokes} strokes`);
});
check('MINI-GAMES: in all nine cabinets a simple player does better on EASY and worse on HARD than on NORMAL, and every level keeps its own best score', () => {
  for (const id of PLAYED) { const { easy, normal, hard } = measure(stage, id); must(easy > normal + 2 && normal > hard + 2, `${id} gives ${[easy, normal, hard].map(v => v.toFixed(1)).join(', ')} points of 100 on EASY, NORMAL, HARD`); }
  openPage(stage, 'arcade'); const best = stage.run("(st.arcadeBest = {}, ['normal', 'easy', 'hard'].forEach((level, i) => { st.settings.level = level; startArcade(0); st.arcadeMini.raw = 90 - i * 20; endArcade(); }), JSON.stringify([st.arcadeBest, meta.arcadeBest]))"), want = '{"pong":900,"pong:easy":700,"pong:hard":500}'; must(best === `[${want},${want}]`, `the best scores are ${best}`);
});
check('SKIP: every warm-up and every review in mid-air can be left with a button or ESCAPE, that changes nothing, and the golf goes on; with SKIP MINI-GAMES none comes at all', () => {
  const state = () => stage.run("JSON.stringify([st.money, st.score, st.reputation, st.hype, st.compliance, st.auditRisk, st.runway, st.strikes, st.ledger, st.golf.lift, st.golf.drift, Golf.round.strokes, Golf.round.fly && [Golf.round.fly.shot.x, Golf.round.fly.shot.y]])"), games = stage.run('ARCADE_GAME_IDS');
  for (const large of [false, true]) for (const [name, slot, screen] of [['warm-up', 'pregateMini', 'pregate'], ['review in mid-air', 'chaosMini', 'chaos']]) for (const [i, id] of games.entries()) {
    openPage(stage, name); stage.run(`st.settings.large = ${large}; st.${slot} = createMinigameInstance('${id}', { worldId: 1, seconds: 10 }); drawScreen()`); const before = state(), where = `${name}, ${id}, ${large ? 150 : 100} %`; if (large && i % 2) { stage.fire('document', 'keydown', { key: 'Enter' }); stage.run('drawScreen()'); }                      // before the game has begun, and after
    const left = () => stage.run(`st.${slot} && st.${slot}.left`), clock = left(); stage.run('for (let i = 0; i < 90; i++) updateAll(1 / 60); drawScreen()'); must(stage.run('st.screen') === screen, `${where}: it is over before anybody has played`); must((left() === clock) === (large && !(i % 2)), `${where}: the clock stands at ${left()} and began at ${clock}, ${large && !(i % 2) ? 'before' : 'after'} START`); if (i % 3) stage.fire('document', 'keydown', { key: 'Escape' }); else { const e = stage.draw('drawScreen()').find(e => /^SKIP/.test(e.text)); must(e, `${where}: no button says SKIP`); const on = { clientX: e.x + e.w / 2, clientY: e.y + e.h / 2 }; stage.fire('canvas', 'mousedown', on); stage.fire('window', 'mouseup', on); stage.fire('canvas', 'click', on); }
    must(stage.run(`st.screen === 'playing' && !st.${slot}`), `${where}: it goes on`); must(state() === before, `${where}: skipping it made ${state()} out of ${before}`);
    const next = screen === 'chaos' ? 'rest' : 'power', now = () => stage.run('Golf.round.phase'); stage.run('if (Golf.round.fly) Golf.round.fly.asked = true'); for (let n = 1; n < 1500 && now() !== next; n++) { stage.pass(1 / 60); stage.run('updateAll(1 / 60)'); if (next === 'power' && !(n % 30)) stage.run('Golf.press()'); } must(now() === next, `${where}: after it the golf stands still at "${now()}"`);
  }
  const flight = (skip) => { openPage(stage, 'golf, ready'); stage.run(`st.settings.skipGames = ${skip}; st.totalHolesCleared = 5; WORLDS[0].difficulty = 30; Golf.press(); Golf.round.swing(1, 0)`); let came = false; for (let i = 0; i < 900 && !came && stage.run("Golf.round.phase") === 'flight'; i++) { stage.pass(1 / 60); stage.run('Golf.update(1 / 60)'); came = stage.run("st.screen") === 'chaos'; } return came; }, usual = stage.run('WORLDS[0].difficulty');
  try { must(flight(false), 'a review that has to come does not come: this check is broken'); must(!flight(true), 'a review comes in spite of SKIP MINI-GAMES'); } finally { stage.run(`WORLDS[0].difficulty = ${usual}`); }
  const offered = (skip, token) => { openPage(stage, 'golf, card'); stage.run(`st.settings.skipGames = ${skip}; st.powerups.find(p => p.id === 'skip').owned = ${token}`); return stage.draw('drawScreen()').some(e => e.text === (token ? 'USE TOKEN' : 'WARM-UP')); }; must(offered(false, false), 'the card of a hole offers no warm-up'); must(!offered(true, false), 'the card of a hole offers a warm-up in spite of SKIP MINI-GAMES'); must(offered(true, true), 'with SKIP MINI-GAMES a Skip Token cannot be used any more');
});

let failed = 0;
for (const [status, name] of results) {
  console.log(`${status === 'PASS' ? '  ✓' : '  ✗'} ${name}`);
  if (status === 'FAIL') failed++;
}
if (errors.length) console.log('console.error output during run:', errors.slice(0, 5));
console.log(failed === 0 ? 'ALL CHECKS PASSED' : `${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
