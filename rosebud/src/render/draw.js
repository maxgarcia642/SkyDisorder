// SkyDisorder — Drawing helpers: text, panels, buttons, pictures.

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// ── HIGH CONTRAST ────────────────────────────────────────────────────────────────────────
// The same picture in stronger paint: letters bright and solid on black (at least 7 to 1), dark letters black, glass that nothing shines
// through, edges that can be seen. Everything that goes through rect(), small(), txt() and UI.button() gets it; without the setting a
// colour comes back as it is.
const PAINTS = new Map(), INK = 0.45, DARK = 0.06;
/** [red, green, blue, opacity] of a colour as this game writes them, or null for any other paint. */
function colorParts(c) {
  if (typeof c !== 'string') return null;
  if (c[0] === '#') { const n = c.length < 6 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return n.some(Number.isNaN) ? null : [...n, 1]; }
  const n = c.startsWith('rgb') ? c.match(/[\d.]+/g).map(Number) : []; return n.length < 3 ? null : [n[0], n[1], n[2], n[3] ?? 1];
}
/** How bright a colour looks, 0 … 1: what the contrast of two colours is counted with. */
function brightness([r, g, b]) { const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
/** The colour, mixed with white until it is bright enough. */
function lifted([r, g, b], least) {
  for (let k = 0; ; k += 0.04) { const c = [r, g, b].map(v => Math.round(v + (255 - v) * Math.min(1, k))); if (k >= 1 || brightness(c) >= least) return c; }
}
const PAINTERS = {
  ink: (p) => (brightness(p) < DARK ? '#000000' : `rgb(${lifted(p, INK).join(',')})`),
  rimmed: (p) => `rgb(${lifted(p, INK).join(',')})`,                                                                     // letters with a black rim are never black themselves, however dark they are otherwise
  glass: (p, c) => (p[3] >= 0.4 && brightness(p) < DARK ? '#000000' : c),
  edge: (p, c) => (p[3] === 0 ? c : brightness(p) < DARK ? '#000000' : `rgba(${lifted(p, 0.3).join(',')},${p[3] < 0.3 ? 0.6 : 1})`),
};
function painted(kind, color) {
  if (!st.settings.contrast) return color; const key = kind + color;
  let out = PAINTS.get(key); if (out === undefined) { const p = colorParts(color); out = p ? PAINTERS[kind](p, color) : color; if (PAINTS.size > 600) PAINTS.clear(); PAINTS.set(key, out); }
  return out;
}
const inkOf = (color, rim = false) => painted(rim ? 'rimmed' : 'ink', color), glassOf = (color) => painted('glass', color), edgeOf = (color) => painted('edge', color);

function rect(x, y, w, h, color, radius = 0, stroke = null, line = 1) {
  color = glassOf(color); stroke = stroke && edgeOf(stroke);
  X.save();
  if (radius > 0) {
    roundRectPath(X, x, y, w, h, radius);
    X.fillStyle = color;
    X.fill();
    if (stroke) {
      X.strokeStyle = stroke;
      X.lineWidth = line;
      X.stroke();
    }
  } else {
    X.fillStyle = color;
    X.fillRect(x, y, w, h);
    if (stroke) {
      X.strokeStyle = stroke;
      X.lineWidth = line;
      X.strokeRect(x, y, w, h);
    }
  }
  X.restore();
}

// Both fonts of the game draw "fi", "fl" and "ff" as one joined letter in a single cell, which squeezes a word in a font where every letter has
// a cell of its own. An invisible mark between the two (U+200C, the zero-width non-joiner) keeps them apart. The same few hundred texts come
// every frame, so the answers are kept.
const APART = new Map();
function apart(text) {
  if (typeof text !== 'string' || text.indexOf('f') < 0) return text;
  let out = APART.get(text); if (out === undefined) { out = text.replace(/f(?=[fil])/g, 'f\u200C'); if (APART.size > 1500) APART.clear(); APART.set(text, out); }
  return out;
}

function txt(text, x, y, size, color, outline = true, align = 'center') {
  X.save();
  if (size <= 9.5) { small(text, x, y, Math.max(13.5, size * 2.45), color, align, outline); X.restore(); return; }          // the pixel font cannot be read that small
  text = apart(text);
  X.font = `bold ${size}px "Press Start 2P","Courier New",monospace`;
  X.textAlign = align;
  X.textBaseline = 'middle';
  if (outline) {
    X.lineWidth = Math.max(2, size / (st.settings.contrast ? 3 : 5));
    X.strokeStyle = st.settings.contrast ? '#000' : 'rgba(0,0,0,0.9)';
    X.strokeText(text, x, y);
  }
  X.fillStyle = inkOf(color, outline);
  X.fillText(text, x, y);
  X.restore();
}

// CS-10 PERF: wrapLines is called every frame by many static-text overlays
// (bureaucracy, pitch, review, pivot, spoon ceremony, epilogue, IPO, gameover,
// boardroom, HUD footnote toast). Each call previously allocated a split array,
// intermediate strings, and a result array on EVERY frame the overlay was open,
// producing steady GC pressure. Since the input text and wrap width are constant
// while an overlay is up, we memoize by "text|maxChars" so a cache hit returns
// the same array with zero allocations. Behavior/output is identical.
const _wrapCache = new Map();
const _WRAP_CACHE_LIMIT = 400;

function computeWrapLines(text, maxChars) {
  // A word longer than a line, as the name of a folder can be, is broken: it would run out of its box.
  const most = Math.max(1, Math.floor(maxChars)), words = String(text).split(' ').flatMap(word => (word.length > most ? word.match(new RegExp(`.{1,${most}}`, 'gsu')) : word));
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function wrapLines(text, maxChars) {
  const key = maxChars + '|' + text;
  const cached = _wrapCache.get(key);
  if (cached) return cached;
  const lines = computeWrapLines(text, maxChars);
  // Simple size cap to prevent unbounded growth from highly dynamic text.
  if (_wrapCache.size >= _WRAP_CACHE_LIMIT) _wrapCache.clear();
  _wrapCache.set(key, lines);
  return lines;
}

// Fix #11 — lerp helper
function lerp(a, b, t) { return a + (b - a) * t; }

function getRarityColor(r) {
  if (r === 'legendary') return COL.gold;
  if (r === 'epic') return COL.pur;
  if (r === 'rare') return COL.cyan;
  if (r === 'uncommon') return COL.grn;
  return '#888';
}

const _sprites = {};

function loadSprite(path) {
  if (_sprites[path]) return _sprites[path];
  const img = new Image();
  img.src = path;
  _sprites[path] = img;
  return img;
}
