/**
 * The whole game under a canvas that writes down what is painted where: every text, every filled box and every picture, with all
 * scaling, turning and clipping worked out. That is how verify-stub.mjs can tell whether a text is cut off, lies on another one or
 * is too faint. There is no browser in it: how it really looks still has to be looked at.
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import vm from 'vm';

const home = join(dirname(fileURLToPath(import.meta.url)), '..'), noop = () => {};

/** The scripts of the page in their order, read and compiled once. */
let scripts = null; const allScripts = () => (scripts ||= [...readFileSync(join(home, 'index.html'), 'utf8').matchAll(/<script src="\.\/([^"]+)" defer>/g)].map(([, file]) => new vm.Script(readFileSync(join(home, file), 'utf8'), { filename: file })));

/** Random numbers that come out the same every time. */
export function dice(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** A 2D context with a log. An entry: { kind: text, outline, fill, stroke or image; x, y, w, h: the box on the canvas; clip: the box it can be seen in, or null; alpha; and for a text: text, px, color, mid: how far down its middle line is }. */
function recorder(letter) {
  const log = [], kept = [], gradient = { addColorStop: noop }; let path = [], s = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, clip: null, alpha: 1, font: '10px sans-serif', align: 'start', fill: '#000', stroke: '#000' };
  const at = (x, y) => [s.a * x + s.c * y + s.e, s.b * x + s.d * y + s.f];
  const around = (points) => { let x = Infinity, y = Infinity, r = -Infinity, b = -Infinity; for (const [px, py] of points) { if (px < x) x = px; if (px > r) r = px; if (py < y) y = py; if (py > b) b = py; } return { x, y, w: r - x, h: b - y }; };
  const box = (x, y, w, h) => around([at(x, y), at(x + w, y), at(x, y + h), at(x + w, y + h)]);
  const both = (p, q) => { if (!p) return q; const x = Math.max(p.x, q.x), y = Math.max(p.y, q.y); return { x, y, w: Math.max(0, Math.min(p.x + p.w, q.x + q.w) - x), h: Math.max(0, Math.min(p.y + p.h, q.y + q.h) - y) }; };
  const note = (kind, where, more) => { if (self.on && where) log.push({ kind, ...where, clip: s.clip, alpha: s.alpha, ...more }); };
  /** Both fonts give every letter the same width: a whole em in the pixel font, 0.4 em in the other (letter() tells). The mark that keeps "f" and "i" apart takes no room. */
  const fonts = new Map(), widths = new Map(), font = () => { let f = fonts.get(s.font); if (!f) fonts.set(s.font, f = { px: Number(/([\d.]+)px/.exec(s.font)[1]), press: /Press Start/.test(s.font) }); return f; };
  const letters = (text) => { let n = widths.get(text); if (!n) { n = [0, 0]; for (const c of text) if (!/[\u200C\u200D\uFE0F]/.test(c)) n[/\p{Extended_Pictographic}/u.test(c) ? 1 : 0]++; widths.set(text, n); } return n; };
  const measure = (text) => { const { px, press } = font(), [plain, pictures] = letters(String(text)); return { px, press, w: ((press ? 1 : letter()) * plain + (press ? 2.75 : 1.1) * pictures) * px }; };
  /** How far a text reaches above and below its middle line, as a share of its size, as measured in the browser: quotation marks and brackets stand higher than the letters, and tails and commas go lower. */
  const reach = (text, press) => (press ? [0.5, 0.5] : [/["'`()[\]{}|/\\$@é²°]/.test(text) ? 0.34 : 0.26, /[gjpqyQ,;]/.test(text) ? 0.46 : /[()[\]{}|/\\$]/.test(text) ? 0.38 : 0.3]);
  const write = (kind, text, x, y) => {
    const { px, press, w } = measure(text), left = s.align === 'center' ? x - w / 2 : s.align === 'right' ? x - w : x, [up, down] = reach(String(text), press);
    note(kind, box(left, y - up * px, w, (up + down) * px), { text: String(text).replace(/\u200C/g, ''), px: px * Math.hypot(s.a, s.b), mid: at(x, y)[1], color: kind === 'text' ? s.fill : s.stroke, turned: Math.abs(s.b) > 0.01 });
  };
  const self = {
    log, on: false,
    save() { kept.push({ ...s }); }, restore() { if (kept.length) s = kept.pop(); },
    transform(a, b, c, d, e, f) { const m = { ...s }; s.a = m.a * a + m.c * b; s.b = m.b * a + m.d * b; s.c = m.a * c + m.c * d; s.d = m.b * c + m.d * d; s.e = m.a * e + m.c * f + m.e; s.f = m.b * e + m.d * f + m.f; },
    setTransform(a, b, c, d, e, f) { Object.assign(s, { a, b, c, d, e, f }); }, translate(x, y) { self.transform(1, 0, 0, 1, x, y); }, scale(x, y) { self.transform(x, 0, 0, y, 0, 0); }, rotate(r) { self.transform(Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0); },
    beginPath() { path = []; }, closePath: noop, moveTo(x, y) { path.push(at(x, y)); }, lineTo(x, y) { path.push(at(x, y)); }, arcTo(x, y) { path.push(at(x, y)); }, quadraticCurveTo(a, b, x, y) { path.push(at(x, y)); }, bezierCurveTo(a, b, c, d, x, y) { path.push(at(x, y)); },
    arc(x, y, r) { path.push(at(x - r, y - r), at(x + r, y + r)); }, ellipse(x, y, r, q) { path.push(at(x - r, y - q), at(x + r, y + q)); }, rect(x, y, w, h) { path.push(at(x, y), at(x + w, y + h)); }, clip() { if (path.length) s.clip = both(s.clip, around(path)); },
    fill() { if (path.length) note('fill', around(path), { color: s.fill }); }, stroke() { if (path.length) note('stroke', around(path), { color: s.stroke }); }, fillRect(x, y, w, h) { note('fill', box(x, y, w, h), { color: s.fill }); }, strokeRect(x, y, w, h) { note('stroke', box(x, y, w, h), { color: s.stroke }); }, clearRect: noop,
    fillText(text, x, y) { write('text', text, x, y); }, strokeText(text, x, y) { write('outline', text, x, y); }, measureText: (text) => ({ width: measure(text).w }), drawImage(img, ...a) { const [x, y, w, h] = a.length > 4 ? a.slice(4) : a; note('image', box(x, y, w ?? 1, h ?? 1)); },
    createLinearGradient: () => gradient, createRadialGradient: () => gradient, createPattern: () => null, setLineDash: noop, putImageData: noop, createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) }), getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) }),
    set font(v) { s.font = v; }, get font() { return s.font; }, set textAlign(v) { s.align = v; }, set globalAlpha(v) { s.alpha = v; }, get globalAlpha() { return s.alpha; }, set fillStyle(v) { s.fill = v; }, get fillStyle() { return s.fill; }, set strokeStyle(v) { s.stroke = v; },
  };
  return self;
}

/**
 * Starts the game. store: what the browser has saved (it is written to). prefers: what the player has asked the computer for, e.g. 'prefers-contrast: more'.
 * letter: how wide a letter of the small font is; a browser that cannot have the game's own font takes one of about 0.6. pictures: false when none of them arrives.
 * → run(code): what the code gives inside the game; draw(code): the same, and the log of what it painted; roll(seed): begin the random numbers anew; pass(seconds): the clock goes on;
 *   fire(where, type, event): a press or a key, as the browser hands it on (where: canvas, document or window); arrive(): the game's own font comes after all, and the page hears of it.
 */
export function openStage({ store = {}, prefers = '', letter = 0.4, pictures = true } = {}) {
  const paper = recorder(() => letter), blank = recorder(() => letter), listeners = { canvas: {}, document: {}, window: {}, fonts: {} }, hear = (list) => (type, fn) => { (list[type] ||= []).push(fn); }; let clock = 1000, rolls = dice(1), first = true;
  const element = (tag) => { const main = first && tag === 'canvas'; if (main) first = false; return { tagName: tag, style: {}, width: 0, height: 0, naturalWidth: 100, naturalHeight: 100, complete: true, value: '', files: [], firstChild: null, getContext: (kind) => (kind === '2d' ? (main ? paper : blank) : null), addEventListener: main ? hear(listeners.canvas) : noop, removeEventListener: noop, appendChild: noop, insertBefore: noop, removeChild: noop, remove: noop, click: noop, classList: { add: noop, remove: noop }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 750, height: 560 }) }; };
  class Picture { constructor() { this.complete = pictures; this.naturalWidth = this.naturalHeight = pictures ? 100 : 0; } addEventListener() {} }
  class Sound { constructor() { this.gain = { value: 1, setValueAtTime: noop, linearRampToValueAtTime: noop, exponentialRampToValueAtTime: noop, cancelScheduledValues: noop }; this.frequency = { value: 0 }; this.playbackRate = { value: 1 }; } connect() {} start() {} stop() {} }
  class Sounds { constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; } createGain() { return new Sound(); } createOscillator() { return new Sound(); } createBufferSource() { return new Sound(); } createBuffer(channels, n) { return { getChannelData: () => new Float32Array(n), copyToChannel: noop }; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } }
  const math = Object.fromEntries(Object.getOwnPropertyNames(Math).map(k => [k, Math[k]])); math.random = () => rolls();
  const box = {
    console: { log: noop, warn: noop, error: noop }, document: { getElementById: element, createElement: element, addEventListener: hear(listeners.document), readyState: 'complete', hidden: false, fonts: { load: () => new Promise(noop), addEventListener: hear(listeners.fonts) } }, addEventListener: hear(listeners.window),
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, matchMedia: (query) => ({ matches: !!prefers && query.includes(prefers) }), navigator: { userAgent: 'stage' }, devicePixelRatio: 1,
    Image: Picture, AudioContext: Sounds, performance: { now: () => clock }, requestAnimationFrame: noop, setTimeout: noop, setInterval: () => 0, clearInterval: noop, clearTimeout: noop, Math: math,
  };
  box.window = box.globalThis = box; const context = vm.createContext(box); for (const script of allScripts()) script.runInContext(context);
  const run = (code) => vm.runInContext(code, context);
  return {
    run, draw(code) { paper.log.length = 0; paper.on = true; try { if (typeof code === 'function') code(); else run(code); } finally { paper.on = false; } return paper.log.slice(); },
    roll: (seed) => { rolls = dice(seed); }, pass: (seconds) => { clock += seconds * 1000; }, fire: (where, type, event = {}) => { for (const fn of listeners[where][type] || []) fn({ type, button: 0, preventDefault: noop, ...event }); },
    arrive() { letter = 0.4; for (const fn of listeners.fonts.loadingdone || []) fn({ type: 'loadingdone' }); },
  };
}
