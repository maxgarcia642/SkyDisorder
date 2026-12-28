/**
 * SkyDisorder — the kit every screen is built from: readable small text, plates, buttons, pages, and one place for messages.
 *
 * A button is drawn and made clickable by the same call, so the picture and the click area cannot disagree.
 * Messages wait in a line of their own: one at a time, never while somebody is aiming or swinging, dropped when stale.
 *
 * LARGE TEXT: everything is drawn one and a half times as large, and a page becomes one column that scrolls between a fixed head and a
 * fixed foot. A page says where its things stand at the usual size, through UI.at(), UI.text(), UI.line() and UI.foot(); at that size they
 * stand exactly there, and in the column one under the other.
 */
const READ = '"VT323","Cascadia Mono",Consolas,"Courier New",monospace';
/**
 * How wide a letter of the small font is, as a share of its size: that is what the pages are laid out for. As long as the font has not arrived, or
 * when it cannot be had, the browser takes another one, and its letters are wider: they are drawn smaller by readFit, so that they take the same room.
 * That is measured again whenever a font has arrived, however late.
 */
const readWide = 0.4, readFont = (px) => `${px * readFit}px ${READ}`; let readFit = 1;
function measureFonts() { X.save(); X.font = `100px ${READ}`; const w = X.measureText('MMMMMMMMMM').width / 1000; readFit = w > 0.41 && w < 0.9 ? readWide / w : 1; X.restore(); }
measureFonts(); if (document.fonts && document.fonts.load) { document.fonts.addEventListener('loadingdone', measureFonts); for (const font of ['20px VT323', '20px "Press Start 2P"']) document.fonts.load(font).then(measureFonts, measureFonts); }

/** Small text that can be read: px is the height of the font, about 0.4 px wide a letter. */
function small(text, x, y, px, color = COL.white, align = 'left', outline = false) {
  text = apart(text); X.font = readFont(px); X.textAlign = align; X.textBaseline = 'middle';
  if (outline) { const strong = st.settings.contrast; X.lineWidth = Math.max(3, px / (strong ? 3 : 5)); X.strokeStyle = strong ? '#000' : 'rgba(8,4,20,.92)'; X.lineJoin = 'round'; X.strokeText(text, x, y); }
  X.fillStyle = inkOf(color, outline); X.fillText(text, x, y);
}
/** The lines of a small text in a column so many pixels wide. */
const smallLines = (text, px, wide) => wrapLines(text, Math.max(6, Math.floor(wide / (px * readWide))));
/** Lines of small text in a column so many pixels wide. → how many lines */
function smallWrap(text, x, y, px, wide, color, align = 'left', most = 9, step = px * 0.92) {
  const lines = smallLines(text, px, wide), n = Math.min(most, lines.length);
  for (let i = 0; i < n; i++) small(i === n - 1 && lines.length > n ? lines[i].slice(0, -1) + '…' : lines[i], x, y + i * step, px, color, align);
  return n;
}
/** A paragraph for a place that has so much room and no more: in letters of px, or in smaller ones when it is longer. Only what does not fit in letters of 16 is cut, with three dots. One line is 0.8 of its size high, from the quotation marks down to the tails. → { px, step, lines } */
function fitted(text, px, wide, high) {
  for (;; px = Math.max(16, px - 1)) {
    const step = px * 0.92, most = Math.max(1, Math.floor((high - px * 0.8) / step + 1)), lines = smallLines(text, px, wide); if (lines.length <= most) return { px, step, lines };
    if (px <= 16) return { px, step, lines: [...lines.slice(0, most - 1), lines[most - 1].slice(0, -1) + '…'] };
  }
}
/** The dark glass behind the numbers. */
function plate(x, y, w, h, edge = 'rgba(255,255,255,.22)', fill = 'rgba(12,7,26,.84)', r = 7) { rect(x, y, w, h, fill, r, edge, 1.5); }

// ── LARGE TEXT ───────────────────────────────────────────────────────────────────────────
/** k: how much larger. x, wide: where the column begins on the canvas, and how wide it is in the units a page draws in. end, foot: where it ends at the latest, and where the buttons under it stand. */
const LARGE = Object.freeze({ k: 1.5, x: 20, wide: 464, end: 500, foot: 506 }), large = () => !!st.settings.large;
/** The size of letters that stand somewhere in the picture and not on a page. */
const sized = (px) => (large() ? px * LARGE.k : px);
/** The column: the next free height in it, the row of cards that is being filled, the buttons for the foot, how far it is scrolled (at) and can be (most), how much of it is seen (room), and who has to come into sight. live: the last picture had one. */
const FLOW = { on: false, live: false, key: '', y: 0, row: null, foot: [], at: 0, most: 0, room: 0, want: '' };

// ── buttons ──────────────────────────────────────────────────────────────────────────────
const UI = {
  list: [],
  /** Call before the topmost layer is drawn: buttons underneath stop working. */
  begin() { UI.shut(); UI.list.length = 0; },
  /** label: one line, or a list of them. act runs on a click, or when its key is pressed ('a|b': either of them). on: filled; off: grey, does nothing. who: the one person this button is about, in a list that moves up. */
  button(x, y, w, h, label, act, { color = COL.yel, on = false, off = false, key = '', px = 19, hint = '', pulse = false, who } = {}) {
    const strong = st.settings.contrast, hover = !off && UI.over(x, y, w, h), tint = off ? '#6b6478' : inkOf(color);
    if (pulse && !off) { X.save(); X.globalAlpha = UI.glow(); rect(x - 3, y - 3, w + 6, h + 6, 'rgba(0,0,0,0)', 9, tint, 3); X.restore(); }
    rect(x, y, w, h, on ? (hover ? '#ffffff' : tint) : hover ? 'rgba(74,54,116,.97)' : 'rgba(18,10,36,.9)', 6, hover ? '#fff' : tint, !strong ? 2 : off ? 1 : 3);
    const ink = on ? '#140a24' : hover ? '#fff' : tint, mid = y + h / 2 - (hint ? 6 : -0.5); if (Array.isArray(label)) label.forEach((line, i) => small(line, x + w / 2, mid + (i - (label.length - 1) / 2) * px * 0.92, px, ink, 'center')); else small(label, x + w / 2, mid, px, ink, 'center'); if (hint) small(hint, x + w / 2, y + h / 2 + px * 0.5, Math.max(13, px * 0.7), on ? 'rgba(20,10,36,.75)' : '#a99fc0', 'center');
    if (!off) UI.put({ x, y, w, h, act, key, who });
  },
  /** How strong the outline is around the button to press next: it breathes, and with CALM MOTION it holds still. */
  glow: () => (st.settings.calm ? 0.5 : 0.35 + 0.25 * Math.sin(st.time * 5)),
  /** An area that reacts to clicks without being drawn. */
  area(x, y, w, h, act, key = '', who) { UI.put({ x, y, w, h, act, key, who }); },
  /** A key without a button. */
  hot(key, act) { UI.list.push({ x: -9, y: -9, w: 0, h: 0, act, key }); },
  hit(mx, my) { for (let i = UI.list.length - 1; i >= 0; i--) { const b = UI.list[i]; if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return b; } return null; },
  click(mx, my) { const b = UI.hit(mx, my); if (!b) return false; b.act(mx, my); return true; },
  /** Whoever answers to a key. */
  named(key) { const k = key.length === 1 ? key.toLowerCase() : key; return ((k === 'Enter' || k === ' ') && UI.marked()) || UI.list.find(b => b.key && b.key.split('|').includes(k)); },
  key(key) { const b = UI.named(key); if (!b) return false; b.act(b.x + b.w / 2, b.y + b.h / 2); return true; },

  // What is drawn larger is also pressed larger. view: from the units that are drawn in to the canvas, null when they are the same.
  // top and end: what is to be seen of a column that scrolls. What lies outside cannot be clicked, but TAB finds it and brings it into sight.
  view: null,                                             // { k, dx, dy, top, end }
  /** Is the pointer over this box, in the units that are drawn in? */
  over(x, y, w, h) { const v = UI.view; let mx = st.mouseX, my = st.mouseY; if (v) { if (v.end && (my < v.top || my > v.end)) return false; mx = (mx - v.dx) / v.k; my = (my - v.dy) / v.k; } return mx > x && mx < x + w && my > y && my < y + h; },
  put(b) {
    const v = UI.view; if (!v) { UI.list.push(b); return; } const { k, dx, dy } = v, { act } = b, at = { x: b.x, y: b.y, w: b.w, h: b.h, fixed: !v.end }; let x = b.x * k + dx, y = b.y * k + dy, w = b.w * k, h = b.h * k;
    if (v.end) { const lo = Math.max(y, v.top), hi = Math.min(y + h, v.end); if (hi - lo < 6) { x = y = -9; w = h = 0; } else { y = lo; h = hi - lo; } }
    UI.list.push({ ...b, x, y, w, h, at, act: (mx, my) => act((mx - dx) / k, (my - dy) / k) });
  },
  /** Where something stands on its page, however far that is scrolled. */
  spot: (b) => b.at || b,
  same: (a, b) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h && !!a.fixed === !!b.fixed,

  // For the keyboard alone: TAB walks over everything on a page that can be pressed, ENTER or SPACE presses what is marked. The mouse takes the mark away.
  // The mark is a place, and the person its button is about. When the page changes under it, or somebody else moves up to that place, nothing is marked any more:
  // a second ENTER never hires or lets go the next one. TAB then goes on from there (n: how many stops were in front of it), not from the top of the page.
  mark: null,                                             // { where, x, y, w, h, fixed, who, n }
  where() { return st.screen + (st.ledgerOverlayOpen ? ' ledger' : ''); },
  /** Where TAB works. Not on the menu (it has the arrows), in a cabinet (every key is the game's), where files are chosen, or on the course itself. */
  walks() { return !activeMini() && st.screen !== 'menu' && st.screen !== 'repo' && (st.screen !== 'playing' || st.ledgerOverlayOpen); },
  /** What TAB stops at: everything with a place, and the topmost where two share one. */
  stops() { const seen = []; return UI.list.filter(b => UI.spot(b).w > 0).reverse().filter(b => { const s = UI.spot(b); return !seen.some(t => UI.same(s, t)) && seen.push(s); }).reverse(); },
  marked() { const m = UI.mark; return (m && m.where === UI.where() && UI.walks() && UI.stops().find(b => UI.same(UI.spot(b), m) && b.who === m.who)) || null; },
  tab(by) {
    if (!UI.walks()) return false; const all = UI.stops(), m = UI.mark, i = all.indexOf(UI.marked()), was = i < 0 && m && m.where === UI.where() ? Math.min(m.n, all.length - 1) : -1;
    const n = i >= 0 ? (i + by + all.length) % all.length : was >= 0 ? (by > 0 ? was : (was - 1 + all.length) % all.length) : by > 0 ? 0 : all.length - 1, b = all[n]; if (!b) return false;
    const { x, y, w, h, fixed } = UI.spot(b); UI.mark = { where: UI.where(), x, y, w, h, fixed, who: b.who, n }; if (b.at && !fixed) UI.show(b.at); return true;
  },
  ring() { const b = UI.marked(); if (!b || !b.w) return; X.save(); X.globalAlpha = 1; rect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 'rgba(0,0,0,0)', 9, '#ffffff', 3); X.restore(); },

  // ── the column of a page with LARGE TEXT ──
  /** Open it: from here on everything is drawn one and a half times as large, and moves when the page is scrolled. key: which page this is; another one begins at its top. */
  open(key, top, end = LARGE.end) {
    const f = FLOW, { k, x } = LARGE, band = bandShape(); if (band && band.foot) end = band.y - 6; if (f.key !== key) Object.assign(f, { key, at: 0, most: 0 }); f.at = clamp(f.at, 0, f.most);
    Object.assign(f, { on: true, live: true, y: 4, row: null, room: end - top });      // y: room for the outline of what comes first
    f.foot.length = 0; X.save(); X.beginPath(); X.rect(0, top, W, end - top); X.clip(); X.translate(x, top - f.at); X.scale(k, k); UI.view = { k, dx: x, dy: top - f.at, top, end };
  },
  /** Close it: now it is known how long it was. The bar beside it, and the buttons under it. */
  shut() {
    const f = FLOW, v = UI.view; if (!f.on) return; f.on = false; X.restore(); UI.view = null; const room = v.end - v.top, long = f.y * v.k; f.most = Math.max(0, Math.round(long - room));
    if (f.most) { const h = Math.max(40, room * room / long); rect(W - 21, v.top, 9, room, 'rgba(255,255,255,.14)', 4); rect(W - 21, v.top + (room - h) * clamp(f.at / f.most, 0, 1), 9, h, COL.cyan, 4); }
    if (f.want) { const b = UI.list.find(b => b.who === f.want && b.at && !b.at.fixed); if (b) { f.want = ''; UI.show(b.at); } }          // not there yet: the page is still fading in
    UI.grow(0, 0, LARGE.x, LARGE.foot, () => {
      const wide = 473, go = 60, room = wide - 2 * (go + 6), all = f.foot.map(b => ({ ...b, w: Math.max(54, b.label.length * b.px * readWide + 20) })), used = all.reduce((sum, b) => sum + b.w + 6, -6), more = Math.min(46, Math.max(0, room - used) / Math.max(1, all.length)); let x = 0;
      for (const b of all) { UI.button(x, 0, b.w + more, 32, b.label, b.act, { ...b.more, px: b.px, hint: '' }); x += b.w + more + 6; }
      if (f.most) for (const [i, by, label] of [[0, -1, 'UP'], [1, 1, 'DOWN']]) UI.button(wide - (2 - i) * go - (1 - i) * 6, 0, go, 32, label, () => { UI.page(by); playClick(); }, { px: 21, color: COL.cyan, off: by < 0 ? f.at <= 0 : f.at >= f.most });
    });
  },
  /** The first thing on the page, so many units high, stays in sight: the column begins under it. */
  pin(h, run) { const { top } = UI.view, { key } = FLOW, was = FLOW.foot.slice(); X.restore(); UI.view = null; UI.grow(0, 0, LARGE.x, top, run); UI.open(key, top + h * LARGE.k); FLOW.foot.push(...was); },
  /** Scroll the page by so many units of the canvas. → false when it has nothing to scroll */
  scroll(by) { const f = FLOW; if (!f.live || !f.most) return false; f.at = clamp(f.at + by, 0, f.most); return true; },
  /** Scroll by as much as is in sight, less two lines, so that nothing is jumped over. by: 1 is down, −1 is up */
  page: (by) => UI.scroll(by * Math.max(40, FLOW.room - 60)),
  /** Bring a place in the column into sight. */
  show({ y, h }) { const f = FLOW, room = f.room, lo = y * LARGE.k - 10, hi = (y + h) * LARGE.k + 10; if (lo < f.at) f.at = Math.max(0, lo); else if (hi > f.at + room) f.at = hi - room; },
  /** Where a card stands: as given, or at the next free place of the column, in as many columns as fit. → { x, y, w } */
  at(x, y, w, h, gap = 7) {
    const f = FLOW; if (!f.on) return { x, y, w }; let r = f.row; const cols = Math.max(1, Math.floor((LARGE.wide + gap) / (w + gap)));
    if (!r || r.n >= cols || r.cols !== cols || r.h !== h) { r = f.row = { y: f.y, h, cols, n: 0 }; f.y += h + gap; }
    const wide = (LARGE.wide - gap * (cols - 1)) / cols; return { x: r.n++ * (wide + gap), y: r.y, w: wide };
  },
  /** So much height in the column, over its whole width. → where it begins */
  take(h, gap = 6) { const { y } = FLOW; FLOW.row = null; FLOW.y += h + gap; return y; },
  /** A paragraph: as given, or whole in the column. → how many lines it has */
  text(text, x, y, px, wide, color, align = 'left', most = 9, step = px * 0.92) {
    if (!FLOW.on) return smallWrap(text, x, y, px, wide, color, align, most, step);
    const n = smallLines(text, px, LARGE.wide).length; return smallWrap(text, align === 'center' ? LARGE.wide / 2 : 0, UI.take(n * step) + step / 2, px, LARGE.wide, color, align === 'center' ? align : 'left', n, step);
  },
  /** One line as given, or a paragraph in the column. */
  line(text, x, y, px, color, align = 'left') { if (FLOW.on) UI.text(text, x, y, px, 0, color, align); else small(text, x, y, px, color, align); },
  /** A paragraph of which nobody knows how long it is, for a place so wide and so high with its middle at y: it gets smaller before it leaves its place. In the column it is a paragraph like any other. */
  fit(text, x, y, px, wide, high, color, align = 'center') {
    if (FLOW.on) { UI.text(text, x, y, px, wide, color, align); return; } const f = fitted(text, px, wide, high); f.lines.forEach((line, i) => small(line, x, y + (i - (f.lines.length - 1) / 2) * f.step, f.px, color, align));
  },
  /** In the column: a word on the left and its number on the right, or the number under the word when they do not fit beside each other. */
  pair(label, value, tint = '#fff', color = COL.pale, px = 21) {
    value = String(value); const lines = smallLines(label, px, LARGE.wide), beside = lines[lines.length - 1].length + value.length + 2 <= LARGE.wide / (px * readWide), n = lines.length + (beside ? 0 : 1), y = UI.take(n * px, 3) + px / 2;
    lines.forEach((t, i) => small(t, 0, y + i * px, px, color)); small(value, LARGE.wide, y + (n - 1) * px, px, tint, 'right');
  },
  /** In the column: a picture, and beside it some rows of words, each [text, px, colour]. */
  beside(img, edge, rows, s = 84) {
    const all = rows.flatMap(([text, px, color]) => smallLines(text, px, LARGE.wide - s - 12).map(line => [line, px, color])), high = all.reduce((sum, r) => sum + r[1] * 0.95, 0), y = UI.take(Math.max(s, high)); let at = y + Math.max(0, (s - high) / 2);
    GolfHud.face(img, 0, y, s, edge); for (const [line, px, color] of all) { small(line, s + 12, at + px * 0.475, px, color); at += px * 0.95; }
  },
  /** In the column: a button over its whole width, as high as its words need. */
  wide(label, act, more = {}) { const px = more.px || 19, lines = smallLines(label, px, LARGE.wide - 20), h = 20 + lines.length * px * 0.92; UI.button(0, UI.take(h), LARGE.wide, h, lines, act, more); },
  /** In the column: what a choice changes. */
  changes(list, px = 19) { const n = changeRows(list, LARGE.wide, px, 99).length; drawChanges(list, LARGE.wide / 2, UI.take(n * px * 0.95, 10) + px * 0.475, LARGE.wide, px, 99); },
  /** A button under the page: as given, or in the foot. */
  foot(x, y, w, h, label, act, more = {}) { if (FLOW.on) FLOW.foot.push({ label, act, more, px: Math.min(26, more.px || 19) }); else UI.button(x, y, w, h, label, act, more); },
  /** Draw a group of things larger, one and a half times as a rule, so that their point ox, oy lies on x, y of the canvas. */
  grow(ox, oy, x, y, run, k = LARGE.k) {
    const dx = x - ox * k, dy = y - oy * k, was = UI.view; X.save(); X.translate(dx, dy); X.scale(k, k); UI.view = { k, dx, dy }; try { run(); } finally { UI.view = was; X.restore(); }
  },
};

// ── whole pages ──────────────────────────────────────────────────────────────────────────
/** The head of a page with LARGE TEXT: the title in as many lines as it needs, a word on either side under it, and then the column. */
function largeHead(title, color, size, left = '', right = '') {
  const px = size * LARGE.k, wide = (text, p) => text.length * p * readWide; let y = 12 + px / 2; for (const text of wrapLines(title, Math.floor((W - 30) / px))) { txt(text, W / 2, y, px, color); y += px + 6; }
  if (left) { const all = smallLines(left, 28.5, W - 44); all.forEach((text, i) => small(text, 22, y + 5 + i * 27, 28.5, COL.pale)); y += (all.length - 1) * 27; if (right && wide(all[all.length - 1], 28.5) + wide(right, 36) > W - 70) y += 32; }
  if (right) small(right, W - 22, y + 5, 36, COL.grn, 'right'); UI.open(title, y + (left || right ? 26 : -4));
}
/** The middle line of the head of a page. While a message is up it makes way for the strip that stands in: three units are free between the two. What a page shows begins at 54 at the earliest. */
const headLine = () => { const at = bandShape(); return 30 + (at && at.strip ? at.slide * (at.y + at.strip + 3 + 8.5 - 30) : 0); };
/** The world behind dark glass, a title, and a word on either side of it. */
function page(title, color = COL.yel, left = '', right = '') {
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.82)'); if (large()) { largeHead(title, color, 17, left, right); return; }
  const y = headLine(); txt(title, W / 2, y, 17, color); if (left) small(left, 36, y + 1, 19, COL.pale); if (right) small(right, W - 36, y + 1, 24, COL.grn, 'right');
}
/** The same, with everything in one frame. The title is low enough for the strip above it: from 35 on. */
function sheet(title, color = COL.yel, x = 40, y = 30, wide = W - 80) {
  UI.begin(); drawBackground(); rect(0, 0, W, H, 'rgba(8,4,20,.74)'); if (large()) { plate(3, 3, W - 6, H - 6, color, COL.night, 10); largeHead(title, color, title.length > 22 ? 14 : 18); return; }
  plate(x, y, wide, H - 2 * y, color, COL.night, 10); txt(title, W / 2, y + 26, title.length > 22 ? 14 : 18, color);
}
function backButton(act = () => { playClick(); transitionTo('menu'); }, label = 'BACK') { UI.foot(W / 2 - 90, 502, 180, 32, label, act, { px: 23, key: 'Escape', color: COL.mute }); }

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
/** Beside the card before a hole, over the course between the weather and the map, and on every other page in a strip that hangs from the upper edge, so low that the title stays in sight under it (strip: how high it is; its own upper edge is out of sight). With LARGE TEXT a page ends above it (foot). */
function bandPlace() {
  if (large()) return bandBrief() ? { x: 199, y: 112, w: 392, most: 4 } : { x: LARGE.x, y: 0, w: W - 2 * LARGE.x, most: 9, foot: LARGE.end };
  if (st.screen === 'arcade' && st.arcadePhase === 'result') return { x: 95, y: 484, w: 560, most: 3 };
  if (st.screen !== 'playing') return { x: 10, y: -3, w: W - 20, most: 2, strip: 35 };
  return Golf.stage === 'card' ? { x: 372, y: 62, w: 366, most: 9 } : Golf.stage === 'offer' ? { x: 95, y: 5, w: 560, most: 3 } : { x: 134, y: 78, w: 468, most: Golf.stage === 'play' ? BRIEF.lines : 5 };
}
/** The lines of a text as the band shows them: smaller letters before anything is cut, and three dots where something was. In the strip one line, or two in small letters. → { px, lines } */
function bandLines(text, room, { most, strip }) {
  const k = large() ? LARGE.k : 1, wide = (px) => Math.max(6, Math.floor(room / (px * readWide))), sizes = strip ? [[20, 1], [18, 1], [17, most], [16, most]] : [[20, Math.min(3, most)], [18, most]];
  const [size] = sizes.find(([size, n]) => wrapLines(text, wide(size * k)).length <= n) || sizes[sizes.length - 1], px = size * k; let lines = wrapLines(text, wide(px));
  if (lines.length > most) { lines = lines.slice(0, most); lines[most - 1] = lines[most - 1].slice(0, wide(px) - 2).replace(/[\s.,;:!?…-]+$/, '') + ' …'; }
  return { px, lines };
}
/** The line that is up, as it stands on the canvas, or null. slide: how far it has come in, 0 … 1. The strip has no room for a face. */
function bandShape() {
  const m = BAND.now; if (!m || st.screen === 'paused') return null; const k = large() ? LARGE.k : 1, at = bandPlace(), face = !at.strip && m.who && getPortrait(m.who), pic = face && face.complete && face.naturalWidth ? face : null;
  const { px, lines } = bandLines(m.text, at.w - (at.strip ? 16 : 28 * k) - (pic ? 44 * k : 0), at), step = px * (at.strip ? 0.92 : 0.95), h = at.strip || Math.max(pic ? 52 * k : 0, lines.length * step + 16 * k);
  return { ...at, y: at.foot ? at.foot - h : at.y, h, k, px, lines, step, pic, slide: clamp(Math.min(BAND.t * 6, (bandLife() - BAND.t) * 6), 0, 1) };
}
function drawBand() {
  const m = BAND.now, at = bandShape(); BAND.down = 0; BAND.box = null; if (!at) return;
  const { x, w, h, k, px, lines, step, pic, slide } = at, y = at.y - (1 - slide) * (at.foot ? 0 : 14); BAND.down = at.y + h; BAND.box = { x, y: at.y - 14, w, h: h + 14 };
  X.save(); X.globalAlpha = slide; plate(x, y, w, h, m.color, 'rgba(14,8,30,.94)'); if (pic) X.drawImage(pic, x + 6 * k, y + (h - 40 * k) / 2, 40 * k, 40 * k);
  lines.forEach((line, i) => small(line, x + (pic ? 54 * k : w / 2), y + h / 2 + (i - (lines.length - 1) / 2) * step, px, m.color, pic ? 'left' : 'center')); X.restore();
}

const commas = (n) => Math.round(n).toLocaleString('en-US');
const dollars = (n) => (n < 0 ? '−$' : '$') + commas(Math.abs(n));
