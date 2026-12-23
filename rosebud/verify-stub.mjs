// Stub harness: executes the scripts of index.html, in their order, under a minimal DOM/canvas/WebAudio stub,
// ticks the loop, visits every menu screen, and reports runtime errors.
// Run: node rosebud/verify-stub.mjs   (from the repo root or rosebud/)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import vm from 'vm';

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
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  createGain() { return new AudioNodeStub(); }
  createOscillator() { return new AudioNodeStub(); }
  createBuffer(channels, length) { return { getChannelData: () => new Float32Array(length), copyToChannel: noop }; }
  createBufferSource() { return Object.assign(new AudioNodeStub(), { playbackRate: { value: 1 } }); }
  resume() { return Promise.resolve(); }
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
  footnotePage, scrollFootnotes, ARCHITECT_FOOTNOTES, NOTES, musicTick, startMusic, saveRun, loadRun, getFreshState, UI, Golf, W, H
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
  for (const s of ['menu', 'worldmap', 'jobfair', 'bench', 'training', 'arcade', 'watch', 'repo', 'shop', 'settings', 'leaderboard', 'credits', 'footnotes']) {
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
    if (!end.engineId || !end.performance || !(end.score >= 0 && end.score <= 100)) throw new Error(`${id}: ${JSON.stringify(end)}`);
  }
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

let failed = 0;
for (const [status, name] of results) {
  console.log(`${status === 'PASS' ? '  ✓' : '  ✗'} ${name}`);
  if (status === 'FAIL') failed++;
}
if (errors.length) console.log('console.error output during run:', errors.slice(0, 5));
console.log(failed === 0 ? 'ALL CHECKS PASSED' : `${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
