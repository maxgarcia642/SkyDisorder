/**
 * SkyDisorder — the kit every screen is built from: readable small text, plates, buttons, pages, and one place for messages.
 *
 * A button is drawn and made clickable by the same call, so the picture and the click area cannot disagree.
 * Messages wait in a line of their own: one at a time, never while somebody is aiming or swinging, dropped when stale.
 */
const READ = '"VT323","Cascadia Mono",Consolas,"Courier New",monospace';
/** How wide a letter of the small font is, as a share of its size. Measured when the font has arrived. */
let readWide = 0.4;
function measureFonts() { X.save(); X.font = `100px ${READ}`; const w = X.measureText('MMMMMMMMMM').width / 1000; if (w > 0.2 && w < 0.9) readWide = w; X.restore(); }
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('20px VT323'), document.fonts.load('20px "Press Start 2P"')]).then(measureFonts, measureFonts); else measureFonts();

/** Small text that can be read: px is the height of the font, about 0.4 px wide a letter. */
function small(text, x, y, px, color = COL.white, align = 'left', outline = false) {
  text = apart(text); X.font = `${px}px ${READ}`; X.textAlign = align; X.textBaseline = 'middle';
  if (outline) { X.lineWidth = Math.max(3, px / 5); X.strokeStyle = 'rgba(8,4,20,.92)'; X.lineJoin = 'round'; X.strokeText(text, x, y); }
  X.fillStyle = color; X.fillText(text, x, y);
}
/** Lines of small text in a column so many pixels wide. → how many lines */
function smallWrap(text, x, y, px, wide, color, align = 'left', most = 9, step = px * 0.92) {
  const lines = wrapLines(text, Math.max(6, Math.floor(wide / (px * readWide)))), n = Math.min(most, lines.length);
  for (let i = 0; i < n; i++) small(i === n - 1 && lines.length > n ? lines[i].slice(0, -1) + '…' : lines[i], x, y + i * step, px, color, align);
  return n;
}
/** The dark glass behind the numbers. */
function plate(x, y, w, h, edge = 'rgba(255,255,255,.22)', fill = 'rgba(12,7,26,.84)', r = 7) { rect(x, y, w, h, fill, r, edge, 1.5); }

// ── buttons ──────────────────────────────────────────────────────────────────────────────
const UI = {
  list: [],
  /** Call before the topmost layer is drawn: buttons underneath stop working. */
  begin() { UI.list.length = 0; },
  /** act runs on a click, or when its key is pressed ('a|b': either of them). on: filled; off: grey, does nothing. who: the one person this button is about, in a list that moves up. */
  button(x, y, w, h, label, act, { color = COL.yel, on = false, off = false, key = '', px = 19, hint = '', pulse = false, who } = {}) {
    const hover = !off && st.mouseX > x && st.mouseX < x + w && st.mouseY > y && st.mouseY < y + h, tint = off ? '#6b6478' : color;
    if (pulse && !off) { X.save(); X.globalAlpha = UI.glow(); rect(x - 3, y - 3, w + 6, h + 6, 'rgba(0,0,0,0)', 9, tint, 3); X.restore(); }
    rect(x, y, w, h, on ? (hover ? '#ffffff' : tint) : hover ? 'rgba(74,54,116,.97)' : 'rgba(18,10,36,.9)', 6, hover ? '#fff' : tint, 2);
    small(label, x + w / 2, y + h / 2 - (hint ? 6 : -0.5), px, on ? '#140a24' : hover ? '#fff' : tint, 'center'); if (hint) small(hint, x + w / 2, y + h / 2 + px * 0.5, Math.max(13, px * 0.7), on ? 'rgba(20,10,36,.75)' : '#a99fc0', 'center');
    if (!off) UI.list.push({ x, y, w, h, act, key, who });
  },
  /** How strong the outline is around the button to press next: it breathes, and with CALM MOTION it holds still. */
  glow: () => (st.settings.calm ? 0.5 : 0.35 + 0.25 * Math.sin(st.time * 5)),
  /** An area that reacts to clicks without being drawn. */
  area(x, y, w, h, act, key = '') { UI.list.push({ x, y, w, h, act, key }); },
  /** A key without a button. */
  hot(key, act) { UI.list.push({ x: -9, y: -9, w: 0, h: 0, act, key }); },
  hit(mx, my) { for (let i = UI.list.length - 1; i >= 0; i--) { const b = UI.list[i]; if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b; } return null; },
  click(mx, my) { const b = UI.hit(mx, my); if (!b) return false; b.act(mx, my); return true; },
  key(key) { const k = key.length === 1 ? key.toLowerCase() : key, b = ((k === 'Enter' || k === ' ') && UI.marked()) || UI.list.find(b => b.key && b.key.split('|').includes(k)); if (!b) return false; b.act(b.x + b.w / 2, b.y + b.h / 2); return true; },
  // For the keyboard alone: TAB walks over everything on a page that can be pressed, ENTER or SPACE presses what is marked. The mouse takes the mark away.
  // The mark is a place, and the person its button is about. When the page changes under it, or somebody else moves up to that place, nothing is marked any more:
  // a second ENTER never hires or lets go the next one. TAB then goes on from there (n: how many stops were in front of it), not from the top of the page.
  mark: null,                                             // { where, x, y, w, h, who, n }
  where() { return st.screen + (st.ledgerOverlayOpen ? ' ledger' : ''); },
  /** Where TAB works. Not on the menu (it has the arrows), in a cabinet (every key is the game's), where files are chosen, or on the course itself. */
  walks() { return !activeMini() && st.screen !== 'menu' && st.screen !== 'repo' && (st.screen !== 'playing' || st.ledgerOverlayOpen); },
  /** What TAB stops at: everything with a place, and the topmost where two share one. */
  stops() { const seen = new Set(); return UI.list.filter(b => b.w > 0).reverse().filter(b => { const k = `${b.x},${b.y},${b.w},${b.h}`; return !seen.has(k) && seen.add(k); }).reverse(); },
  marked() { const m = UI.mark; return (m && m.where === UI.where() && UI.walks() && UI.stops().find(b => b.x === m.x && b.y === m.y && b.w === m.w && b.h === m.h && b.who === m.who)) || null; },
  tab(by) {
    if (!UI.walks()) return false; const all = UI.stops(), m = UI.mark, i = all.indexOf(UI.marked()), was = i < 0 && m && m.where === UI.where() ? Math.min(m.n, all.length - 1) : -1;
    const n = i >= 0 ? (i + by + all.length) % all.length : was >= 0 ? (by > 0 ? was : (was - 1 + all.length) % all.length) : by > 0 ? 0 : all.length - 1, b = all[n]; if (!b) return false;
    UI.mark = { where: UI.where(), x: b.x, y: b.y, w: b.w, h: b.h, who: b.who, n }; return true;
  },
  ring() { const b = UI.marked(); if (!b) return; X.save(); X.globalAlpha = 1; rect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 'rgba(0,0,0,0)', 9, '#ffffff', 3); X.restore(); },
};

// ── whole pages ──────────────────────────────────────────────────────────────────────────
/** The world behind dark glass, a title, and a word on either side of it. */
function page(title, color = COL.yel, left = '', right = '') {
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.82)'); txt(title, W / 2, 30, 17, color);
  if (left) small(left, 36, 31, 19, COL.pale); if (right) small(right, W - 36, 31, 24, COL.grn, 'right');
}
/** The same, with everything in one frame. */
function sheet(title, color = COL.yel, x = 40, y = 30, wide = W - 80) {
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.74)'); plate(x, y, wide, H - 2 * y, color, COL.night, 10);
  txt(title, W / 2, y + 26, title.length > 22 ? 14 : 18, color);
}
function backButton(act = () => { playClick(); transitionTo('menu'); }, label = 'BACK') { UI.button(W / 2 - 90, 502, 180, 32, label, act, { px: 23, key: 'Escape', color: COL.mute }); }

// ── messages ─────────────────────────────────────────────────────────────────────────────
const BAND = { queue: [], now: null, t: 0, rest: 0, caught: null, down: 0, box: null, log: [] };                           // down: how far down it reaches at the moment; box: where it stands, for a tap; log: what was said, to be read again
const PICTOGRAMS = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, SAID_MOST = 80, BRIEF = { lines: 2, life: 5 }, HURRY = 1.1;
/** How many times as long a line stays up. */
const slowReading = () => (st.settings.slowText ? 2 : 1);
/** Remember a line, to be read again under SETTINGS, WHAT WAS SAID: the newest SAID_MOST of them. */
function keepLine(line) { const { log } = BAND; if (log[log.length - 1]?.text === line.text) return; log.push(line); if (log.length > SAID_MOST) log.shift(); }
/** Put a line into the band. who: whose picture stands beside it. */
function sayLine(text, color = COL.white, { who = null, life = 0 } = {}) {
  text = text.replace(PICTOGRAMS, '').trim(); if (!text) return; const line = { text, color, who };
  if (BAND.caught) { keepLine(line); BAND.caught.push(line); return; }                  // it stands on the card after a hole, which has room for seven
  if (BAND.now?.text === text || BAND.queue.some(q => q.text === text)) return;
  keepLine(line); BAND.queue.push({ ...line, at: st.time, life: (life || clamp(1.6 + text.length * 0.045, 2.4, 12)) * slowReading() }); if (BAND.queue.length > 5) BAND.queue.shift();
}
/** Over a ball in the air a line is short: two lines, five seconds, and a tap puts it away. The rest of it stands in the log. */
const bandBrief = () => st.screen === 'playing' && Golf.stage === 'play';
/** How long the line that is up may stay. On a page it makes room when the next one waits. */
function bandLife() { const m = BAND.now; return Math.min(m.life, slowReading() * (bandBrief() ? BRIEF.life : BAND.queue.length && st.screen !== 'playing' ? HURRY : Infinity)); }
/** A tap on the line that is up puts it away. → true when there was one under this spot */
function dismissLine(mx, my) { const b = BAND.box; if (!BAND.now || !b || mx < b.x || mx > b.x + b.w || my < b.y || my > b.y + b.h) return false; BAND.now = BAND.box = null; BAND.rest = 0.3; return true; }
/** Run something and get its messages as a list instead of on the screen. */
function catchLines(run) { const old = BAND.caught; BAND.caught = []; try { run(); return BAND.caught; } finally { BAND.caught = old; } }
function clearLines() { BAND.queue.length = 0; BAND.now = null; }
function updateBand(dt) {
  const course = st.screen === 'playing', quiet = course ? Golf.quiet : !!activeMini();
  if (BAND.now) {
    if (quiet && BAND.t < 1) BAND.queue.unshift(BAND.now);                                                               // hardly anybody can have read it: later again
    BAND.t += dt;                                                                                                        // on a page the newest word matters most
    if (BAND.t > bandLife() || quiet) { BAND.now = null; BAND.rest = course ? 1.6 : 0.1; } return;
  }
  BAND.rest -= dt; if (quiet || BAND.rest > 0) return;
  while (BAND.queue.length && st.time - BAND.queue[0].at > 14 * slowReading()) BAND.queue.shift();                         // yesterday's news. Who reads slowly sees as many lines as everybody
  if (BAND.queue.length) { BAND.now = BAND.queue.shift(); BAND.t = 0; }
}
/** Beside the card before a hole, over the course between the weather and the map, on top of every other page. */
function bandPlace() {
  if (st.screen === 'arcade' && st.arcadePhase === 'result') return { x: 95, y: 484, w: 560, most: 3 };
  if (st.screen !== 'playing') return { x: 95, y: 12, w: 560, most: 5 };
  return Golf.stage === 'card' ? { x: 372, y: 62, w: 366, most: 9 } : Golf.stage === 'offer' ? { x: 95, y: 5, w: 560, most: 3 } : { x: 134, y: 78, w: 468, most: Golf.stage === 'play' ? BRIEF.lines : 5 };
}
/** The lines of a text as the band shows them: smaller letters before anything is cut, and three dots where something was. → { px, lines } */
function bandLines(text, room, most) {
  const wide = (px) => Math.max(6, Math.floor(room / (px * readWide))); let px = 20, lines = wrapLines(text, wide(px)); if (lines.length > Math.min(3, most)) { px = 18; lines = wrapLines(text, wide(px)); }
  if (lines.length > most) { lines = lines.slice(0, most); lines[most - 1] = lines[most - 1].slice(0, wide(px) - 2).replace(/[\s.,;:!?…-]+$/, '') + ' …'; }
  return { px, lines };
}
function drawBand() {
  const m = BAND.now; BAND.down = 0; BAND.box = null; if (!m || st.screen === 'paused') return;
  const at = bandPlace(), face = m.who && getPortrait(m.who), pic = face && face.complete && face.naturalWidth, room = at.w - 28 - (pic ? 44 : 0), { px, lines } = bandLines(m.text, room, at.most);
  const step = px * 0.95, h = Math.max(pic ? 52 : 0, lines.length * step + 16), slide = Math.min(1, BAND.t * 6, (bandLife() - BAND.t) * 6), y = at.y - (1 - slide) * 14; BAND.down = at.y + h; BAND.box = { x: at.x, y: at.y - 14, w: at.w, h: h + 14 };
  X.save(); X.globalAlpha = clamp(slide, 0, 1); plate(at.x, y, at.w, h, m.color, 'rgba(14,8,30,.94)'); if (pic) X.drawImage(face, at.x + 6, y + (h - 40) / 2, 40, 40);
  lines.forEach((line, i) => small(line, at.x + (pic ? 54 : at.w / 2), y + h / 2 + (i - (lines.length - 1) / 2) * step, px, m.color, pic ? 'left' : 'center')); X.restore();
}

const commas = (n) => Math.round(n).toLocaleString('en-US');
const dollars = (n) => (n < 0 ? '−$' : '$') + commas(Math.abs(n));
